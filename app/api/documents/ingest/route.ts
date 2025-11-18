import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase/client';
import { embeddingService } from '@/lib/services/embedding.service';
import { chunkingService } from '@/lib/services/chunking.service';
import { validationService } from '@/lib/services/validation.service';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;
    const userId = formData.get('userId') as string;
    const title = formData.get('title') as string;

    if (!file || !userId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const supabase = getServiceSupabase();

    // Read file content
    const content = await file.text();

    // Create document record
    const { data: document, error: docError } = await supabase
      .from('documents')
      .insert({
        user_id: userId,
        title: title || file.name,
        file_name: file.name,
        file_size: file.size,
        content_type: file.type,
        status: 'processing',
      })
      .select()
      .single();

    if (docError) {
      console.error('Error creating document:', docError);
      throw docError;
    }

    // Process document in background (in a real app, use a queue)
    processDocument(document.id, content, file.name).catch((error) => {
      console.error('Error processing document:', error);
      // Update document status to failed
      supabase
        .from('documents')
        .update({ status: 'failed' })
        .eq('id', document.id)
        .then(() => {});
    });

    return NextResponse.json({
      success: true,
      documentId: document.id,
      message: 'Document uploaded and processing started',
    });
  } catch (error) {
    console.error('Document ingest error:', error);
    return NextResponse.json(
      { error: 'Failed to upload document' },
      { status: 500 }
    );
  }
}

async function processDocument(documentId: string, content: string, fileName: string) {
  const supabase = getServiceSupabase();

  try {
    // Chunk the document hierarchically
    const chunks = chunkingService.chunkByHierarchy(content, fileName);

    // Validate chunks
    const validChunks = chunks.filter((chunk) => {
      const validation = validationService.validateChunk(chunk.content);
      if (!validation.valid) {
        console.warn(`Skipping invalid chunk: ${validation.reason}`);
      }
      return validation.valid;
    });

    if (validChunks.length === 0) {
      throw new Error('No valid chunks found in document');
    }

    // Generate embeddings in batches
    const batchSize = 10;
    for (let i = 0; i < validChunks.length; i += batchSize) {
      const batch = validChunks.slice(i, i + batchSize);
      const texts = batch.map((chunk) => chunk.content);
      
      const embeddings = await embeddingService.generateBatchEmbeddings(texts);

      // Insert embeddings into database
      const embeddingRecords = batch.map((chunk, index) => ({
        document_id: documentId,
        content: chunk.content,
        embedding: embeddings[index],
        metadata: chunk.metadata,
        chunk_index: chunk.metadata.chunk_index,
        article: chunk.metadata.article,
        section: chunk.metadata.section,
      }));

      const { error: insertError } = await supabase
        .from('document_embeddings')
        .insert(embeddingRecords);

      if (insertError) {
        throw insertError;
      }
    }

    // Update document status to completed
    const { error: updateError } = await supabase
      .from('documents')
      .update({
        status: 'completed',
        metadata: {
          total_chunks: validChunks.length,
          processed_at: new Date().toISOString(),
        },
      })
      .eq('id', documentId);

    if (updateError) throw updateError;

    console.log(`Document ${documentId} processed successfully with ${validChunks.length} chunks`);
  } catch (error) {
    console.error('Error in processDocument:', error);
    throw error;
  }
}


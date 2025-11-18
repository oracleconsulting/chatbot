import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase/client';
import { ragService } from '@/lib/services/rag.service';
import { llmService } from '@/lib/services/llm.service';
import { validationService } from '@/lib/services/validation.service';
import { v4 as uuidv4 } from 'uuid';

export const runtime = 'edge';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const { message, conversationId, userId } = await req.json();

    if (!message || !userId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Sanitize input
    const sanitizedMessage = validationService.sanitizeInput(message);

    const supabase = getServiceSupabase();

    // Get or create conversation
    let convId = conversationId;
    if (!convId) {
      const { data: newConv, error: convError } = await supabase
        .from('conversations')
        .insert({
          user_id: userId,
          title: sanitizedMessage.substring(0, 100),
        })
        .select()
        .single();

      if (convError) throw convError;
      convId = newConv.id;
    }

    // Get conversation history
    const { data: historyData } = await supabase
      .from('messages')
      .select('role, content')
      .eq('conversation_id', convId)
      .order('created_at', { ascending: true })
      .limit(10);

    const conversationHistory = historyData || [];

    // Store user message
    const { data: userMessage, error: userMsgError } = await supabase
      .from('messages')
      .insert({
        conversation_id: convId,
        role: 'user',
        content: sanitizedMessage,
      })
      .select()
      .single();

    if (userMsgError) throw userMsgError;

    // Retrieve relevant context using RAG
    const ragResults = await ragService.retrieveRelevantChunks(sanitizedMessage);
    const context = ragService.formatContext(ragResults);

    // Create a streaming response
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        let fullResponse = '';

        try {
          // Stream the LLM response
          for await (const chunk of llmService.generateStreamingResponse(
            sanitizedMessage,
            context,
            conversationHistory
          )) {
            fullResponse += chunk;
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content: chunk })}\n\n`));
          }

          // Extract citations
          const citations = llmService.extractCitations(fullResponse);
          const hasCitations = citations.length > 0;

          // Validate response
          const validation = validationService.validateResponse(
            ragResults,
            fullResponse,
            hasCitations
          );

          // Store assistant message
          const { data: assistantMessage, error: assistantMsgError } = await supabase
            .from('messages')
            .insert({
              conversation_id: convId,
              role: 'assistant',
              content: fullResponse,
              confidence_score: validation.confidence,
              flagged_for_review: validation.shouldFlag,
              metadata: {
                citations,
                validation_reason: validation.reason,
              },
            })
            .select()
            .single();

          if (assistantMsgError) throw assistantMsgError;

          // Store citations
          if (ragResults.length > 0) {
            const citationData = ragResults.map((result) => ({
              message_id: assistantMessage.id,
              document_id: result.document_id,
              embedding_id: result.id,
              relevance_score: result.similarity,
              article: result.article,
              section: result.section,
            }));

            await supabase.from('citations').insert(citationData);
          }

          // Send metadata
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({
                done: true,
                conversationId: convId,
                messageId: assistantMessage.id,
                confidence: validation.confidence,
                flagged: validation.shouldFlag,
                citations: ragResults.map((r) => ({
                  article: r.article,
                  section: r.section,
                  similarity: r.similarity,
                })),
              })}\n\n`
            )
          );

          controller.close();
        } catch (error) {
          console.error('Stream error:', error);
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ error: 'Failed to generate response' })}\n\n`)
          );
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

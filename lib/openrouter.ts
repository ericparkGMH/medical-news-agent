const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

export async function summarizeArticle(
  title: string,
  description: string | null
): Promise<string | null> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) return null;

  const content = description
    ? `제목: ${title}\n\n내용: ${description}`
    : `제목: ${title}`;

  try {
    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
        'X-Title': 'Medical News Agent',
      },
      body: JSON.stringify({
        model: 'openrouter/auto',
        messages: [
          {
            role: 'system',
            content:
              '당신은 의료 뉴스 전문 번역 및 요약 AI입니다. 영어로 된 의료/건강 뉴스를 한국어로 3-4문장으로 간결하게 요약해주세요. 핵심 내용(질병명, 원인, 영향, 권고사항)을 포함하세요.',
          },
          {
            role: 'user',
            content,
          },
        ],
        max_tokens: 400,
        temperature: 0.3,
      }),
    });

    if (!response.ok) return null;

    const data = await response.json();
    return data.choices?.[0]?.message?.content?.trim() ?? null;
  } catch {
    return null;
  }
}

export async function summarizeBatch(
  articles: Array<{ title: string; description: string | null }>
): Promise<Array<string | null>> {
  const results: Array<string | null> = [];
  for (const article of articles) {
    const summary = await summarizeArticle(article.title, article.description);
    results.push(summary);
    // Small delay to avoid rate limiting
    await new Promise((r) => setTimeout(r, 300));
  }
  return results;
}

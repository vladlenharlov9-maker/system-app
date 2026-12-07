// Vercel serverless function: sends chart images to OpenAI without exposing the API key.
const ALLOWED_IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Разрешён только POST-запрос.' });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: 'На сервере ещё не задан OPENAI_API_KEY. Добавь ключ в Vercel → Settings → Environment Variables и повтори Deploy.' });
  }

  try {
    const { imageDataUrl, market, symbol, timeframe, horizon } = req.body || {};
    if (typeof imageDataUrl !== 'string' || imageDataUrl.length > 7_000_000) {
      return res.status(400).json({ error: 'Загрузи изображение до 5 МБ.' });
    }
    const match = imageDataUrl.match(/^data:(image\/(?:png|jpeg|webp|gif));base64,([A-Za-z0-9+/=]+)$/);
    if (!match || !ALLOWED_IMAGE_TYPES.has(match[1])) {
      return res.status(400).json({ error: 'Формат изображения не поддерживается. Используй PNG, JPG, WEBP или GIF.' });
    }

    const prompt = `Ты — помощник по техническому анализу графиков. Проанализируй только то, что действительно видно на приложенном скриншоте. Контекст пользователя: рынок: ${String(market || 'не указан').slice(0,40)}; инструмент: ${String(symbol || 'не указан').slice(0,40)}; таймфрейм: ${String(timeframe || 'не указан').slice(0,30)}; горизонт: ${String(horizon || 'не указан').slice(0,40)}.\n\nОтветь на русском в структуре:\n1. Что видно на графике (и что не удаётся прочитать).\n2. Текущая структура/направление: восходящая, нисходящая, боковая или неясно.\n3. Видимые уровни поддержки и сопротивления (не придумывай численные значения, если шкала не читается).\n4. Возможные сценарии вверх и вниз и условия их подтверждения/отмены.\n5. Предварительный уклон: LONG / SHORT / WAIT — только если изображение даёт достаточные основания; иначе WAIT.\n6. Чего не хватает для более надёжной оценки.\n\nНе утверждай, что знаешь будущее. Не выдумывай RSI, MACD, объёмы, цены, вероятности, точность, вход, стоп-лосс или тейк-профит, если они не видны или не могут быть обоснованы скриншотом. Не называй это финансовой рекомендацией. Обязательно предупреди, что анализ одного изображения ограничен и сигнал нужно проверять на демосчёте.`;

    const upstream = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
        store: false,
        max_output_tokens: 900,
        input: [{ role: 'user', content: [
          { type: 'input_text', text: prompt },
          { type: 'input_image', image_url: imageDataUrl, detail: 'high' }
        ] }]
      })
    });
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const message = data && data.error && data.error.message;
      console.error('OpenAI API error:', upstream.status, message || 'unknown');
      return res.status(upstream.status === 401 ? 502 : 502).json({ error: upstream.status === 401 ? 'OpenAI отклонил API-ключ. Проверь ключ в настройках Vercel.' : 'OpenAI не смог обработать запрос. Проверь API billing и доступность модели, затем попробуй ещё раз.' });
    }
    const analysis = (data.output || []).flatMap(item => item.content || []).filter(item => item.type === 'output_text').map(item => item.text).join('\n').trim();
    if (!analysis) return res.status(502).json({ error: 'Модель вернула пустой ответ. Попробуй загрузить более чёткий скриншот.' });
    return res.status(200).json({ analysis });
  } catch (error) {
    console.error('Trade AI handler error:', error);
    return res.status(500).json({ error: 'Внутренняя ошибка сервера. Попробуй ещё раз.' });
  }
};

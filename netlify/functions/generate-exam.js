const SCENARIO_ANGLES = [
  '校园与课堂日常',
  '家庭成员与居家互动',
  '朋友相约与周末安排',
  '购物、饮食与日常生活',
  '出行、时间与地点问答',
  '兴趣爱好与学习生活',
];

const EXAM_RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    mc: {
      type: 'ARRAY',
      description: '10 multiple-choice questions',
      items: {
        type: 'OBJECT',
        properties: {
          question: { type: 'STRING' },
          options: { type: 'ARRAY', items: { type: 'STRING' } },
        },
        required: ['question', 'options'],
      },
    },
    tf: {
      type: 'ARRAY',
      description: '5 true-or-false questions',
      items: {
        type: 'OBJECT',
        properties: {
          statement: { type: 'STRING' },
          check: { type: 'STRING' },
        },
        required: ['statement', 'check'],
      },
    },
    matchingOptions: {
      type: 'ARRAY',
      description: '5 dialogue matching response options A to E',
      items: {
        type: 'OBJECT',
        properties: {
          letter: { type: 'STRING' },
          text: { type: 'STRING' },
        },
        required: ['letter', 'text'],
      },
    },
    matching: {
      type: 'ARRAY',
      description: '5 dialogue matching prompts corresponding to options A-E in shuffled order',
      items: { type: 'STRING' },
    },
    wordBank: {
      type: 'ARRAY',
      description: '5 target vocabulary words for fill-in-the-blank',
      items: { type: 'STRING' },
    },
    fillBlank: {
      type: 'ARRAY',
      description: '5 sentences each containing ________ for the wordBank words',
      items: { type: 'STRING' },
    },
    reading: {
      type: 'ARRAY',
      description: '2 reading comprehension passages (passage 1 has 2 questions, passage 2 has 3 questions)',
      items: {
        type: 'OBJECT',
        properties: {
          passage: { type: 'STRING' },
          questions: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                question: { type: 'STRING' },
                options: { type: 'ARRAY', items: { type: 'STRING' } },
              },
              required: ['question', 'options'],
            },
          },
        },
        required: ['passage', 'questions'],
      },
    },
    ordering: {
      type: 'ARRAY',
      description: '5 sentence ordering items with shuffled chunks separated by " / "',
      items: { type: 'STRING' },
    },
    translations: {
      type: 'ARRAY',
      description: '5 English sentences to translate into Chinese',
      items: { type: 'STRING' },
    },
    openQuestions: {
      type: 'ARRAY',
      description: '3 open-ended questions in Chinese',
      items: { type: 'STRING' },
    },
  },
  required: [
    'mc',
    'tf',
    'matchingOptions',
    'matching',
    'wordBank',
    'fillBlank',
    'reading',
    'ordering',
    'translations',
    'openQuestions',
  ],
};

function buildPrompt({ level, startLesson, endLesson, focusNote, avoidExamples, variationSeed }) {
  const isSingle = startLesson === endLesson;
  const scopeDesc = isSingle
    ? `《HSK标准教程 ${level}》第 ${startLesson} 课（单课练习）`
    : `《HSK标准教程 ${level}》第 ${startLesson} 课至第 ${endLesson} 课（阶段综合练习）`;

  const angle = SCENARIO_ANGLES[Math.floor(Math.random() * SCENARIO_ANGLES.length)];

  const earlyLessonGuard =
    level === 1 && endLesson <= 3
      ? `\n- 特别注意：当前属于 HSK1 极早期课次（第 ${endLesson} 课以内），学生词汇量极少。绝对不能出现后面课次的生词（如小猫、椅子、医院、医生、苹果、商店、桌子、工作等未学词）。可以围绕本课核心词进行高频情境复现，并仅搭配最简单的人名（如大卫、李月、王老师、安娜）来组织自然对话与短句。`
      : '';

  const avoidBlock =
    Array.isArray(avoidExamples) && avoidExamples.length > 0
      ? `\n\n【去重指令】本次为重新出题，请务必编写全新语境、全新人名和全新句子，严禁复用以下旧题干：\n${avoidExamples
          .slice(0, 8)
          .map((s, i) => `${i + 1}. ${s}`)
          .join('\n')}`
      : '';

  const focusBlock =
    focusNote && String(focusNote).trim()
      ? `\n\n【教师补充要求】\n${String(focusNote).trim()}`
      : '';

  return `你是一位经验丰富的国际学校对外汉语命题专家，严格遵循姜丽萍主编《HSK标准教程》1—6 级教材体系编写学生练习卷。

【本次命题范围】
- 目标范围：${scopeDesc}
- 本次变化视角：${angle}（随机编号：${variationSeed}）

【严格控词与语法边界（最高优先级）】
1. 只能使用《HSK标准教程》中「HSK ${level} 第 ${endLesson} 课及之前」已学过的词汇与语法点（若级别 > 1，可自然复现更低级别已学词汇）。
2. 核心考点必须高度聚焦于「第 ${startLesson} 课至第 ${endLesson} 课」的新生词、核心句型与交际功能。
3. 严禁超纲词、严禁提前剧透后续课次生词，所有汉字一律使用规范简体中文。${earlyLessonGuard}
4. 试卷面向学生作答，严禁在题干或选项中泄露答案、解析或提示。

【八大题型结构与题量要求】
1. mc（选择题，共 10 题）：
   - 每题含 question（空白处用中文括号“（ ）”表示）和 options（恰好 4 个干扰合理、唯一正确答案的选项）。
   - 正确答案位置在 A/B/C/D 间随机分布，切勿全放在 A。
2. tf（对或错，共 5 题）：
   - 每题含 statement（情境句）和 check（供学生判断对错的陈述句），对、错比例均衡。
3. matchingOptions 与 matching（对话配对，共 5 组）：
   - matchingOptions 为 A、B、C、D、E 五句答句（打乱顺序）；matching 为 5 句问句，与 A—E 形成唯一对应且顺序已打乱。
4. wordBank 与 fillBlank（选词填空，共 5 题）：
   - wordBank 为本课范围内 5 个核心词；fillBlank 为 5 个句子，每句用 8 个下划线“________”留空，且与 wordBank 词序打乱对应。
5. reading（阅读理解，共 2 篇短文、合计 5 题）：
   - 第 1 篇短文配 2 道单选题，第 2 篇短文配 3 道单选题；每道题 options 恰好 3 个选项，正确答案位置随机分布。
6. ordering（连词成句，共 5 题）：
   - 每题为打乱顺序的词块字符串，词块间用“ / ”分隔，能唯一拼出通顺且符合本课语法的完整句子，不要带句末标点。
7. translations（翻译题，共 5 题）：
   - 5 句自然地道、难度匹配的英文句子，确保学生仅用第 ${endLesson} 课以内的中文词汇就能准确翻译。
8. openQuestions（回答问题，共 3 题）：
   - 3 道贴近学生生活、紧扣本课主题的中文开放问答题。${focusBlock}${avoidBlock}

请直接输出严格符合 JSON Schema 的纯 JSON 对象，不要包含任何额外说明文字。`;
}

function normalizeExamPayload(raw) {
  const letters = ['A', 'B', 'C', 'D', 'E'];

  const mc = (raw.mc || []).map((item) => [
    String(item.question || '').trim(),
    (item.options || []).slice(0, 4).map((o) => String(o || '').trim()),
  ]);

  const tf = (raw.tf || []).map((item) => [
    String(item.statement || '').trim(),
    String(item.check || '').trim(),
  ]);

  const matchingOptions = (raw.matchingOptions || []).slice(0, 5).map((item, idx) => [
    String(item.letter || letters[idx] || String.fromCharCode(65 + idx)).trim(),
    String(item.text || '').trim(),
  ]);

  const matching = (raw.matching || []).map((item) => [
    String(typeof item === 'string' ? item : item?.question || '').trim(),
  ]);

  const wordBank = (raw.wordBank || []).map((w) => String(w || '').trim());
  const fillBlank = (raw.fillBlank || []).map((s) => String(s || '').trim());

  const reading = (raw.reading || []).map((block) => ({
    passage: String(block.passage || '').trim(),
    questions: (block.questions || []).map((q) => [
      String(q.question || '').trim(),
      (q.options || []).slice(0, 3).map((o) => String(o || '').trim()),
    ]),
  }));

  const ordering = (raw.ordering || []).map((s) => String(s || '').trim());
  const translations = (raw.translations || []).map((s) => String(s || '').trim());
  const openQuestions = (raw.openQuestions || []).map((s) => String(s || '').trim());

  if (!mc.length || !tf.length || !reading.length) {
    throw new Error('模型返回的试卷结构不完整，请重试。');
  }

  return {
    mc,
    tf,
    matchingOptions,
    matching,
    wordBank,
    fillBlank,
    reading,
    ordering,
    translations,
    openQuestions,
  };
}

exports.handler = async (event) => {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: '仅支持 POST 请求' }),
    };
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        error: '服务端未配置 GEMINI_API_KEY 环境变量，请先在 Netlify 后台添加并重新部署。',
      }),
    };
  }

  let body;
  try {
    body = JSON.parse(event.body || '{}');
  } catch {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ error: '请求体 JSON 格式不正确' }),
    };
  }

  const level = Math.max(1, Math.min(6, parseInt(body.level, 10) || 1));
  const startLesson = Math.max(1, Math.min(20, parseInt(body.startLesson, 10) || 1));
  const endLesson = Math.max(startLesson, Math.min(20, parseInt(body.endLesson, 10) || startLesson));
  const focusNote = typeof body.focusNote === 'string' ? body.focusNote.slice(0, 200) : '';
  const avoidExamples = Array.isArray(body.avoidExamples) ? body.avoidExamples : [];
  const variationSeed = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

  const model = (process.env.GEMINI_MODEL || 'gemini-3.8-flash').trim();
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent`;

  const generationConfig = {
    temperature: 0.9,
    responseMimeType: 'application/json',
    responseSchema: EXAM_RESPONSE_SCHEMA,
  };

  // Gemini 3.x Flash 支持 LOW / MEDIUM / HIGH；LOW 档可加快生成速度并满足 JSON 控词质量
  if (model.includes('gemini-3')) {
    generationConfig.thinkingConfig = { thinkingLevel: 'LOW' };
  }

  const prompt = buildPrompt({
    level,
    startLesson,
    endLesson,
    focusNote,
    avoidExamples,
    variationSeed,
  });

  try {
    const apiRes = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig,
      }),
    });

    const apiJson = await apiRes.json().catch(() => ({}));

    if (!apiRes.ok) {
      const msg = apiJson?.error?.message || `Gemini API 返回异常 (${apiRes.status})`;
      return {
        statusCode: apiRes.status,
        headers,
        body: JSON.stringify({ error: msg }),
      };
    }

    const rawText = apiJson?.candidates?.[0]?.content?.parts
      ?.map((p) => p.text || '')
      .join('')
      .trim();

    if (!rawText) {
      return {
        statusCode: 502,
        headers,
        body: JSON.stringify({ error: '模型未返回有效文本内容，请稍后重试。' }),
      };
    }

    const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    const parsed = JSON.parse(cleaned);
    const examData = normalizeExamPayload(parsed);

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        model,
        exam: examData,
      }),
    };
  } catch (err) {
    console.error('generate-exam error:', err);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        error: err.message || '生成试卷时发生未知错误，请重试。',
      }),
    };
  }
};

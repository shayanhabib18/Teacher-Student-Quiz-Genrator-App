import { config } from './config.js';

// Generate context-aware questions based on description
const generateContextAwareQuestions = (title, description, totalQuestions) => {
  const questions = [];
  
  // Extract key topics and terms from description
  const sentences = description.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const words = description.toLowerCase().split(/[\s,\.;:!?\-]+/).filter(word => word.length > 4);
  
  // Create topic-specific question templates
  const questionTemplates = [
    {
      template: (topic, desc) => `Based on ${topic}, which of the following is TRUE?`,
      answers: (desc, topic) => {
        const key = desc.split(' ').slice(0, 15).join(' ');
        return {
          A: key,
          B: `${topic} is not important`,
          C: `None of the above applies`,
          D: `This is unrelated to the topic`
        };
      }
    },
    {
      template: (topic) => `The main purpose of ${topic} is to:`,
      answers: (desc) => {
        const purpose = desc.length > 100 ? desc.substring(0, 80) + '...' : desc;
        return {
          A: purpose,
          B: `Confuse learners`,
          C: `Serve no practical purpose`,
          D: `Only for academic interest`
        };
      }
    },
    {
      template: (topic) => `In the context of ${topic}, what is most significant?`,
      answers: (desc) => {
        const points = desc.split(/[,.;]/);
        return {
          A: points[0]?.trim() || 'Understanding core concepts',
          B: `Ignoring best practices`,
          C: `Random application`,
          D: `No specific focus needed`
        };
      }
    },
    {
      template: (topic) => `How does ${topic} relate to real-world applications?`,
      answers: () => {
        return {
          A: `It has direct practical and professional relevance`,
          B: `It has no practical applications`,
          C: `Only useful in theoretical contexts`,
          D: `Applicable only to specific niche fields`
        };
      }
    },
    {
      template: (topic) => `Which statement best reflects ${topic}?`,
      answers: (desc) => {
        const keyPoints = desc.split(/[,.;]/);
        return {
          A: keyPoints[Math.floor(Math.random() * Math.min(2, keyPoints.length))]?.trim() || 'It is fundamental to understanding modern systems',
          B: `It is outdated and irrelevant`,
          C: `It only applies to specific situations`,
          D: `Its importance cannot be determined`
        };
      }
    },
    {
      template: (topic) => `What is a key characteristic of ${topic}?`,
      answers: (desc) => {
        return {
          A: `Comprehensive understanding requires studying the core concepts`,
          B: `It can be ignored by professionals`,
          C: `It has no measurable impact`,
          D: `Understanding is purely theoretical`
        };
      }
    },
    {
      template: (topic) => `According to the description, ${topic} involves:`,
      answers: (desc) => {
        const excerpt = desc.split(' ').slice(0, 20).join(' ');
        return {
          A: excerpt,
          B: `Completely unrelated activities`,
          C: `No specific processes or concepts`,
          D: `Random methods and approaches`
        };
      }
    }
  ];

  // Generate questions
  for (let i = 0; i < Math.min(totalQuestions, 15); i++) {
    const templateIndex = i % questionTemplates.length;
    const template = questionTemplates[templateIndex];
    const difficulty = i < Math.ceil(totalQuestions / 3) ? 'easy' : i < Math.ceil((2 * totalQuestions) / 3) ? 'medium' : 'hard';
    
    const question = template.template(title, description);
    const options = template.answers(description, title);
    
    questions.push({
      id: i + 1,
      question,
      options,
      correctAnswer: 'A',
      difficulty
    });
  }

  return questions;
};

export const generateQuizWithAI = async (title, description, totalQuestions, passingScore) => {
  try {
    console.log(`🤖 Starting quiz generation for: "${title}"`);
    console.log(`📝 Description: ${description.substring(0, 100)}...`);
    
    // Use ONLY real Groq API - no fallback to mock data
    console.log('🔄 Calling Groq API to generate questions...');
    const result = await generateWithGroqAPI(title, description, totalQuestions, passingScore);
    console.log(`✅ Successfully generated ${result.questions.length} questions from Groq API`);
    return result;
    
  } catch (error) {
    console.error('❌ Quiz generation failed:', error.message);
    console.error('❌ Cannot create quiz without real AI-generated questions');
    // Don't use fallback - throw error instead
    throw new Error(`Failed to generate quiz with AI: ${error.message}. Please check your GROQ_API_KEY and internet connection.`);
  }
};

// Real Groq API implementation - Enhanced version
const generateWithGroqAPI = async (title, description, totalQuestions, passingScore) => {
  // Check if API key is configured
  if (!config.groqApiKey) {
    throw new Error('GROQ_API_KEY not configured. Please set it in your .env file');
  }

  console.log('🔑 Using Groq API Key:', config.groqApiKey.substring(0, 10) + '...');
  console.log('\n📋 AI PROMPT DETAILS:');
  console.log('   Title:', title);
  console.log('   AI Instructions:\n   ', description.substring(0, 200) + '...');
  console.log('   Questions to generate:', totalQuestions);
  console.log('   Passing score:', passingScore + '%\n');

  const prompt = `You are an expert educator and quiz designer. Create a comprehensive multiple-choice quiz following these EXACT requirements.

CRITICAL REQUIREMENTS - MUST FOLLOW:
===========================================
Quiz Title: "${title}"

TOPIC REQUIREMENTS (READ CAREFULLY):
${description}

Number of Questions Required: EXACTLY ${totalQuestions} questions (no more, no less)
Passing Score: ${passingScore}%

MANDATORY INSTRUCTIONS:
===========================================
1. READ THE TOPIC REQUIREMENTS ABOVE CAREFULLY - Every question MUST relate to these topics
2. Generate EXACTLY ${totalQuestions} multiple-choice questions
3. Questions MUST cover the specific topics, concepts, and skills mentioned in the requirements
4. Each question MUST have exactly 4 options labeled A, B, C, D
5. Only ONE option should be clearly correct
6. Wrong options should be plausible but clearly incorrect
7. Difficulty distribution:
   - First ${Math.ceil(totalQuestions / 3)} questions: easy
   - Next ${Math.floor(totalQuestions / 3)} questions: medium  
   - Last ${Math.floor(totalQuestions / 3)} questions: hard
8. Questions should test different aspects and depth levels of understanding
9. Include practical, conceptual, and application-based questions

CRITICAL OUTPUT FORMAT:
===========================================
Return ONLY valid JSON. NO markdown, NO code blocks, NO extra text.
Start directly with { and end with }

EXACT JSON STRUCTURE:
{
  "title": "${title}",
  "description": "${description}",
  "totalQuestions": ${totalQuestions},
  "passingScore": ${passingScore},
  "questions": [
    {
      "id": 1,
      "question": "Your question text here?",
      "options": {
        "A": "First option text",
        "B": "Second option text",
        "C": "Third option text",
        "D": "Fourth option text"
      },
      "correctAnswer": "A",
      "difficulty": "easy"
    }
  ]
}

Generate ${totalQuestions} questions NOW based on the topic requirements above:`;

  try {
    console.log('📤 Sending request to Groq API...');
    console.log('📝 Full prompt being sent to AI:\n', prompt.substring(0, 500) + '...\n');
    
    const response = await fetch(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${config.groqApiKey}`
        },
        body: JSON.stringify({
          model: 'llama-3.1-8b-instant',
          messages: [
            {
              role: 'system',
              content: 'You are an expert educator and quiz designer. Generate educational quiz questions in valid JSON format only.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.7,
          max_tokens: 4000
        })
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      console.error('❌ Groq API Error:', errorData);
      throw new Error(`Groq API Error: ${errorData.error?.message || response.statusText}`);
    }

    console.log('✅ Groq API response received');
    const data = await response.json();
    
    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      console.error('Invalid response structure:', data);
      throw new Error('Invalid response structure from Groq API');
    }

    const responseText = data.choices[0].message.content;
    
    if (!responseText) {
      throw new Error('Empty response from Groq API');
    }

    console.log('📝 Response text length:', responseText.length);

    // Extract JSON from response (handle potential markdown formatting)
    let jsonMatch = responseText.match(/\{[\s\S]*\}$/);
    if (!jsonMatch) {
      jsonMatch = responseText.match(/\{[\s\S]*\}/);
    }
    
    if (!jsonMatch) {
      console.error('❌ Could not find JSON. Response text:', responseText.substring(0, 500));
      throw new Error('Could not find JSON in Groq response');
    }

    console.log('🔍 Found JSON match, parsing...');
    const quizData = JSON.parse(jsonMatch[0]);
    
    // Validate quiz structure
    if (!quizData.questions || quizData.questions.length === 0) {
      throw new Error('No questions generated');
    }

    console.log(`📊 Generated ${quizData.questions.length} questions`);
    
    // Log ALL questions to verify they match the prompt
    console.log('\n🔍 ALL QUESTIONS GENERATED BY AI:');
    console.log('=' .repeat(60));
    quizData.questions.forEach((q, idx) => {
      console.log(`\nQ${idx + 1} [${q.difficulty}]: ${q.question}`);
      console.log(`   A) ${q.options.A}`);
      console.log(`   B) ${q.options.B}`);
      console.log(`   C) ${q.options.C}`);
      console.log(`   D) ${q.options.D}`);
      console.log(`   ✅ Correct: ${q.correctAnswer}`);
    });
    console.log('=' .repeat(60) + '\n');

    // Ensure all questions have required fields
    quizData.questions = quizData.questions.map((q, idx) => ({
      id: q.id || idx + 1,
      question: q.question || 'Question not found',
      options: q.options || { A: '', B: '', C: '', D: '' },
      correctAnswer: q.correctAnswer || 'A',
      difficulty: q.difficulty || (idx < Math.ceil(totalQuestions / 3) ? 'easy' : idx < Math.ceil((2 * totalQuestions) / 3) ? 'medium' : 'hard')
    }));

    console.log(`✅ Successfully generated and validated ${quizData.questions.length} questions using Groq API`);
    return quizData;

  } catch (error) {
    console.error('❌ Groq API Generation Error:', error.message);
    console.error('Stack:', error.stack);
    throw error;
  }
};

// Auto-grade quiz based on student answers
export const autoGradeQuiz = async (questions, studentAnswers, passingScore = 50) => {
  try {
    console.log('🎯 Auto-grading quiz...');
    console.log(`   Total questions: ${questions.length}`);
    console.log(`   Student answers received: ${studentAnswers.length}`);
    console.log(`   Student answers:`, studentAnswers);
    
    let correctCount = 0;
    const detailedResults = [];

    // Compare student answers with correct answers
    questions.forEach((question, index) => {
      const studentAnswer = studentAnswers[index];
      const isCorrect = studentAnswer === question.correctAnswer;
      
      console.log(`   Q${index + 1}: Student="${studentAnswer}" vs Correct="${question.correctAnswer}" → ${isCorrect ? '✅' : '❌'}`);
      
      if (isCorrect) {
        correctCount++;
      }

      detailedResults.push({
        questionId: question.id,
        question: question.question,
        studentAnswer: studentAnswer || 'Not answered',
        correctAnswer: question.correctAnswer,
        correctOption: question.options?.[question.correctAnswer] || 'Option not found',
        studentOption: question.options?.[studentAnswer] || 'Not answered',
        isCorrect: isCorrect,
        difficulty: question.difficulty || 'unknown'
      });
    });

    // Calculate percentage
    const percentage = Math.round((correctCount / questions.length) * 100);
    const passed = percentage >= passingScore;

    const result = {
      score: percentage,
      correctAnswers: correctCount,
      totalQuestions: questions.length,
      passingScore: passingScore,
      passed: passed,
      feedback: generateFeedback(percentage, passed, correctCount, questions.length),
      detailedResults: detailedResults,
      timestamp: new Date().toISOString()
    };

    console.log(`✅ Quiz Auto-Graded: ${correctCount}/${questions.length} correct (${percentage}%) - ${passed ? 'PASSED' : 'FAILED'}`);
    return result;

  } catch (error) {
    console.error('Auto-grade error:', error);
    throw new Error('Failed to grade quiz: ' + error.message);
  }
};

// Generate feedback based on performance
const generateFeedback = (percentage, passed, correctCount, totalQuestions) => {
  if (percentage === 100) {
    return '🎉 Perfect score! Excellent work!';
  } else if (percentage >= 90) {
    return '⭐ Outstanding performance! Keep up the excellent work!';
  } else if (percentage >= 80) {
    return '👍 Great job! You have a strong understanding of the material.';
  } else if (percentage >= 70) {
    return '✅ Good work! You passed the quiz successfully.';
  } else if (percentage >= 60) {
    return '📚 You passed, but review the material to strengthen your understanding.';
  } else if (passed) {
    return '✔️ You passed, but consider reviewing the concepts you missed.';
  } else {
    return `❌ You didn't pass this time. Review the material and try again. You got ${correctCount}/${totalQuestions} questions correct.`;
  }
};

export default { generateQuizWithAI, autoGradeQuiz };

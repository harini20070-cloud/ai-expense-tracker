import { GoogleGenerativeAI } from '@google/generative-ai';

const getAiClient = () => {
  const apiKey = process.env.AI_API_KEY || process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    return null;
  }
  return new GoogleGenerativeAI(apiKey);
};

// High-precision heuristic fallback engine that parses user's real transactions
const generateHeuristicInsights = ({ expenses, budget, totalSpent, categoryBreakdown }) => {
  const highestCat = categoryBreakdown[0] || { category: 'None', amount: 0, percentage: 0 };
  const budgetAmount = budget ? budget.amount : 0;
  const remaining = budgetAmount > 0 ? budgetAmount - totalSpent : null;

  // Identify potential unnecessary / discretionary expenses (Shopping, Entertainment, Food > $50)
  const discretionary = expenses.filter(
    (e) =>
      ['Shopping', 'Entertainment'].includes(e.category) ||
      (e.category === 'Food' && e.amount > 40)
  );
  const potentialSavings = discretionary.reduce((sum, e) => sum + (e.amount * 0.25), 0);

  // Detect spending patterns
  const weekendExpenses = expenses.filter((e) => {
    const d = new Date(e.date).getDay();
    return d === 0 || d === 6;
  });
  const weekendTotal = weekendExpenses.reduce((sum, e) => sum + e.amount, 0);
  const weekendPct = totalSpent > 0 ? Math.round((weekendTotal / totalSpent) * 100) : 0;

  let patternObs = `Transactions are distributed across ${categoryBreakdown.length} active categories.`;
  if (weekendPct > 40) {
    patternObs += ` Weekend spending accounts for ${weekendPct}% of your total outflow, indicating recreational surges.`;
  } else {
    patternObs += ` Spending appears evenly paced across weekdays.`;
  }

  // Detect high or unusual transactions
  const avgAmount = expenses.length > 0 ? totalSpent / expenses.length : 0;
  const unusual = expenses.filter((e) => e.amount > avgAmount * 2.5);

  let unusualObs = 'No extreme transaction spikes detected for this billing period.';
  if (unusual.length > 0) {
    unusualObs = `Detected ${unusual.length} transactions significantly above your average ticket size ($${avgAmount.toFixed(0)}), headed by "${unusual[0].description}" ($${unusual[0].amount.toFixed(2)} in ${unusual[0].category}).`;
  }

  return {
    monthlySummary: `You have recorded ${expenses.length} transactions totaling $${totalSpent.toFixed(2)} this month.${
      budgetAmount > 0
        ? ` You have used ${((totalSpent / budgetAmount) * 100).toFixed(1)}% of your $${budgetAmount.toFixed(2)} monthly budget (${remaining >= 0 ? `$${remaining.toFixed(2)} remaining` : `$${Math.abs(remaining).toFixed(2)} over budget`}).`
        : ' Setting a monthly budget will help monitor spending against targets.'
    }`,
    highestCategory: {
      category: highestCat.category,
      amount: highestCat.amount,
      percentage: highestCat.percentage,
      insight: `${highestCat.category} represents your largest spending driver at ${highestCat.percentage}% of your expenses ($${highestCat.amount.toFixed(2)}).`
    },
    spendingPatterns: patternObs,
    unusualObservations: unusualObs,
    unnecessaryExpenses: discretionary.slice(0, 4).map((d) => ({
      description: d.description,
      category: d.category,
      amount: d.amount,
      note: 'Discretionary category with potential for substitution or trimming'
    })),
    personalizedSavings: [
      `Limiting discretionary spending in ${highestCat.category} by just 15% could retain approximately $${(highestCat.amount * 0.15).toFixed(2)} per month.`,
      `Reviewing recurring bills and subscriptions could unlock an estimated $${potentialSavings.toFixed(2)} in monthly cashflow.`,
      `Implement a 48-hour delay rule on non-essential online purchases above $50 to curb impulse transactions.`
    ],
    simpleHabits: [
      'Conduct a 5-minute Sunday spending audit to track category progress before the week begins.',
      'Adopt the 50/30/20 budget framework: 50% essentials, 30% lifestyle, 20% savings & emergency cushion.',
      'Log cash and incidental expenses immediately using the SmartSpend AI quick-entry modal.'
    ],
    disclaimer: 'SmartSpend AI provides general budgeting and spending habit suggestions only. This does not constitute certified financial or investment advice.'
  };
};

export const aiService = {
  async analyzeExpenses({ expenses, budget, totalSpent, categoryBreakdown, currency = '$' }) {
    const ai = getAiClient();

    if (!ai) {
      console.log('AI Key not configured. Using high-precision heuristic financial engine.');
      return generateHeuristicInsights({ expenses, budget, totalSpent, categoryBreakdown });
    }

    try {
      const model = ai.getGenerativeModel({ model: 'gemini-1.5-flash' });

      const prompt = `
You are SmartSpend AI, a friendly and astute personal financial budgeting assistant.
Analyze the user's spending data and return a STRICT JSON object (no markdown wrapping, pure valid JSON).

User Expenses Data:
- Total Spent: ${currency}${totalSpent.toFixed(2)}
- Monthly Budget: ${budget ? `${currency}${budget.amount}` : 'None set'}
- Transaction Count: ${expenses.length}
- Category Breakdown: ${JSON.stringify(categoryBreakdown)}
- Top Transactions: ${JSON.stringify(expenses.slice(0, 15).map(e => ({ desc: e.description, cat: e.category, amt: e.amount, date: e.date })))}

Output JSON schema strictly matching:
{
  "monthlySummary": "string describing overview and health",
  "highestCategory": {
    "category": "string",
    "amount": number,
    "percentage": number,
    "insight": "string"
  },
  "spendingPatterns": "string describing time, frequency, or trend patterns",
  "unusualObservations": "string describing outlier transactions or sudden jumps",
  "unnecessaryExpenses": [
    {
      "description": "string",
      "category": "string",
      "amount": number,
      "note": "string"
    }
  ],
  "personalizedSavings": ["tip 1", "tip 2", "tip 3"],
  "simpleHabits": ["habit 1", "habit 2", "habit 3"],
  "disclaimer": "SmartSpend AI provides general budgeting insights only and does not constitute certified financial investment advice."
}
`;

      const result = await model.generateContent(prompt);
      const text = result.response.text().trim();
      const cleaned = text.replace(/```json/gi, '').replace(/```/g, '').trim();
      return JSON.parse(cleaned);
    } catch (err) {
      console.warn('Gemini API call failed or timed out:', err.message);
      console.log('Falling back gracefully to heuristic financial analysis.');
      return generateHeuristicInsights({ expenses, budget, totalSpent, categoryBreakdown });
    }
  },

  async chatWithAssistant({ message, expenses, budget, totalSpent, categoryBreakdown, currency = '$' }) {
    const ai = getAiClient();
    const lower = message.toLowerCase();

    // Context summary prepared for both LLM and heuristic response
    const highestCat = categoryBreakdown[0] || { category: 'None', amount: 0, percentage: 0 };
    const budgetAmount = budget ? budget.amount : 0;
    const remainingBudget = budgetAmount > 0 ? budgetAmount - totalSpent : 0;

    // Direct smart query matching for instant zero-latency responses
    if (!ai) {
      if (lower.includes('where am i spending the most') || lower.includes('highest spending category') || lower.includes('top category')) {
        return `You are spending the most on **${highestCat.category}**, with a total of **${currency}${highestCat.amount.toFixed(2)}** (${highestCat.percentage}% of your total expenses this month).`;
      }

      if (lower.includes('highest expense') || lower.includes('biggest expense') || lower.includes('single highest')) {
        const sorted = [...expenses].sort((a, b) => b.amount - a.amount);
        if (sorted.length > 0) {
          const top = sorted[0];
          return `Your single highest expense this month was **${currency}${top.amount.toFixed(2)}** for **"${top.description}"** (${top.category}) on ${new Date(top.date).toLocaleDateString()}.`;
        }
        return `You have not logged any expenses for this period yet.`;
      }

      if (lower.includes('food') || lower.includes('dining') || lower.includes('groceries')) {
        const foodExp = expenses.filter((e) => e.category === 'Food');
        const foodTotal = foodExp.reduce((s, e) => s + e.amount, 0);
        return `You have spent **${currency}${foodTotal.toFixed(2)}** on **Food** across ${foodExp.length} transactions this month.`;
      }

      if (lower.includes('budget') || lower.includes('how much left') || lower.includes('remaining')) {
        if (budgetAmount <= 0) {
          return `You haven't configured a budget for this month yet. You can set one on the **Budget** page!`;
        }
        return `Your monthly budget is **${currency}${budgetAmount.toFixed(2)}**. You have spent **${currency}${totalSpent.toFixed(2)}**, leaving you with **${currency}${remainingBudget.toFixed(2)}** (${remainingBudget >= 0 ? 'within budget' : 'over budget'}).`;
      }

      if (lower.includes('reduce') || lower.includes('saving') || lower.includes('save money') || lower.includes('suggestions')) {
        return `Here are 3 immediate ways to optimize your finances:
1. **Focus on ${highestCat.category}**: Trimming 15% here saves ${currency}${(highestCat.amount * 0.15).toFixed(2)}.
2. **Review Small Recurring Buys**: Micro-purchases under $15 add up quickly over 30 days.
3. **Automate Savings First**: Transfer 10–20% of your earnings to savings on payday before spending on discretionary items.`;
      }

      // Default comprehensive assistant response
      return `Based on your live records for this month:
- **Total Spent**: ${currency}${totalSpent.toFixed(2)} across ${expenses.length} transactions
- **Top Category**: ${highestCat.category} (${currency}${highestCat.amount.toFixed(2)})
${budgetAmount > 0 ? `- **Budget**: ${currency}${budgetAmount.toFixed(2)} (${remainingBudget >= 0 ? `${currency}${remainingBudget.toFixed(2)} remaining` : `${currency}${Math.abs(remainingBudget).toFixed(2)} exceeded`})` : ''}

Feel free to ask me specifics, like:
- *"How much did I spend on Travel?"*
- *"What was my biggest expense?"*
- *"Give me tailored saving suggestions"*`;
    }

    try {
      const model = ai.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const prompt = `
You are SmartSpend AI, an empathetic and highly practical financial budgeting assistant.
Answer the user's question clearly, concisely, and supportively using ONLY their actual expense data provided below.
Provide general budgeting insights and habits only. Do NOT provide certified investment, stock, or tax advice.

User Question: "${message}"

User Current Month Financial Context:
- Total Spending: ${currency}${totalSpent.toFixed(2)}
- Active Budget: ${budget ? `${currency}${budget.amount}` : 'None'}
- Category Distribution: ${JSON.stringify(categoryBreakdown)}
- Recent Transactions: ${JSON.stringify(expenses.slice(0, 20).map(e => ({ desc: e.description, cat: e.category, amt: `${currency}${e.amount}`, date: e.date })))}

Respond concisely in clean markdown format with bullet points and bold highlights.
`;
      const result = await model.generateContent(prompt);
      return result.response.text().trim();
    } catch (err) {
      console.warn('Gemini chat error:', err.message);
      return `I analyzed your transactions directly: You've spent a total of **${currency}${totalSpent.toFixed(2)}** across ${expenses.length} purchases, with **${highestCat.category}** taking the top spot at **${currency}${highestCat.amount.toFixed(2)}**. How else can I help analyze your budget?`;
    }
  }
};

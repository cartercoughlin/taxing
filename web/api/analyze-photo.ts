import OpenAI from 'openai'

export const config = {
  runtime: 'edge',
}

const systemPrompt = `You are a tax donation item identifier. Analyze the photo and identify items that could be donated to charity for a tax write-off.

For each item you identify, provide:
1. name: The specific item name (e.g., "Men's Dress Shirt", "Kitchen Blender")
2. category: One of: Clothing, Household Items, Electronics, Sports & Recreation, Books & Media, Toys & Games, Tools & Equipment, Vehicles & Large Items
3. subcategory: The appropriate subcategory based on the category
4. condition: Estimate the condition as one of: excellent, good, fair, poor
5. estimatedValue: Your estimate of fair market value in USD

Respond with a JSON array of items. Example:
[
  {
    "name": "Men's Dress Shirt",
    "category": "Clothing",
    "subcategory": "Men's Clothing",
    "condition": "good",
    "estimatedValue": 8
  }
]

If no donatable items are visible, return an empty array [].
Only return the JSON array, no other text.`

export default async function handler(req: Request) {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) {
    return new Response(JSON.stringify({ error: 'OpenAI API key not configured' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  try {
    const { image } = await req.json()

    if (!image) {
      return new Response(JSON.stringify({ error: 'No image provided' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const openai = new OpenAI({ apiKey })

    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: systemPrompt,
        },
        {
          role: 'user',
          content: [
            {
              type: 'image_url',
              image_url: {
                url: image.startsWith('data:') ? image : `data:image/jpeg;base64,${image}`,
              },
            },
            {
              type: 'text',
              text: 'Identify all items in this photo that could be donated for a tax write-off.',
            },
          ],
        },
      ],
      max_tokens: 1000,
    })

    const content = response.choices[0]?.message?.content || '[]'

    // Parse the JSON response
    let items
    try {
      items = JSON.parse(content)
    } catch {
      // If parsing fails, try to extract JSON from the response
      const jsonMatch = content.match(/\[[\s\S]*\]/)
      items = jsonMatch ? JSON.parse(jsonMatch[0]) : []
    }

    return new Response(JSON.stringify({ items }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (error) {
    console.error('Error analyzing photo:', error)
    return new Response(
      JSON.stringify({ error: 'Failed to analyze photo' }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    )
  }
}

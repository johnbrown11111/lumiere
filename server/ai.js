import Anthropic from '@anthropic-ai/sdk'
import { db } from './db.js'

const client = new Anthropic({ authToken: process.env.ANTHROPIC_API_KEY })

export function registerAI(app) {
  // Generate a personalized reply to a contact submission
  app.post('/api/ai/reply/:id', async (req, res) => {
    try {
      const contact = db.prepare('SELECT * FROM contacts WHERE id = ?').get(req.params.id)
      if (!contact) return res.status(404).json({ error: 'Contact not found' })

      const msg = await client.messages.create({
        model: 'claude-opus-4-7',
        max_tokens: 500,
        messages: [{
          role: 'user',
          content: `You are a representative of Lumière, a luxury model management agency with offices in Milan, Paris, London, New York, Tokyo, Los Angeles, Amsterdam, and Hamburg. Write a warm, professional reply to this inquiry. Sign as "The Lumière Team". Be concise (120 words max).

Name: ${contact.name}
Email: ${contact.email}
Subject: ${contact.subject}
Message: ${contact.message}`
        }]
      })
      res.json({ reply: msg.content[0].text })
    } catch (e) {
      res.status(500).json({ error: e.message })
    }
  })

  // Score and categorize a contact submission
  app.post('/api/ai/score/:id', async (req, res) => {
    try {
      const contact = db.prepare('SELECT * FROM contacts WHERE id = ?').get(req.params.id)
      if (!contact) return res.status(404).json({ error: 'Contact not found' })

      const msg = await client.messages.create({
        model: 'claude-opus-4-7',
        max_tokens: 300,
        messages: [{
          role: 'user',
          content: `Analyze this inquiry to Lumière model agency. Return JSON only: {"priority": "high|medium|low", "category": "model_application|booking|press|partnership|spam|other", "summary": "one sentence"}

Name: ${contact.name}
Subject: ${contact.subject}
Message: ${contact.message}`
        }]
      })
      const text = msg.content[0].text.match(/\{[\s\S]*\}/)?.[0]
      res.json(JSON.parse(text || '{}'))
    } catch (e) {
      res.status(500).json({ error: e.message })
    }
  })
}

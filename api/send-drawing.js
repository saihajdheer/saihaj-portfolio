/**
 * Vercel Serverless Function: /api/send-drawing
 * Receives visitor doodles from the About page playground and forwards them to Saihaj's email.
 * Configured via environment variables:
 * - RECIPIENT_EMAIL (defaults to saihajdheer@gmail.com)
 * - RESEND_API_KEY (optional: if present, sends real email via Resend API)
 */

module.exports = async (req, res) => {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  try {
    const { drawing, name, message, honeypot } = req.body || {};

    // Basic spam prevention (honeypot field should be empty)
    if (honeypot) {
      return res.status(400).json({ error: 'Spam detected.' });
    }

    // Validation — a drawing OR a written message is required
    const hasDrawing = typeof drawing === 'string' && /^data:image\/(png|jpe?g|webp);base64,/i.test(drawing);
    const hasMessage = typeof message === 'string' && message.trim().length > 0;
    if (drawing && !hasDrawing) {
      return res.status(400).json({ error: 'Please send a PNG, JPG or WebP drawing.' });
    }
    if (!hasDrawing && !hasMessage) {
      return res.status(400).json({ error: 'A drawing or a message is required.' });
    }
    if (hasDrawing && drawing.length > 4 * 1024 * 1024) {
      return res.status(413).json({ error: 'That drawing is a little too large — try a smaller canvas.' });
    }

    // Sanitize optional fields
    const visitorName = (name && typeof name === 'string') 
      ? name.trim().slice(0, 100).replace(/[<>]/g, '') 
      : 'A Friendly Visitor';
    
    const visitorNote = (message && typeof message === 'string') 
      ? message.trim().slice(0, 1000).replace(/[<>]/g, '') 
      : 'No extra note left — just pure creative magic!';

    const recipient = process.env.RECIPIENT_EMAIL || 'saihajdheer@gmail.com';
    const resendApiKey = process.env.RESEND_API_KEY;

    // Extract base64 payload for attachment (drawing submissions only)
    const base64Data = hasDrawing ? drawing.split(',')[1] : null;

    // If RESEND_API_KEY is configured, dispatch through Resend REST API
    if (resendApiKey) {
      const emailPayload = {
        from: 'Playground Masterpiece <onboarding@resend.dev>',
        to: [recipient],
        subject: hasDrawing ? `🎨 New Masterpiece from ${visitorName}!` : `💌 New note from ${visitorName}!`,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; background: #fdf9f6; border-radius: 16px; border: 1px solid #ebdcd5;">
            <h2 style="color: #e8587a; margin-top: 0;">${hasDrawing ? '🎨 You got a new visitor drawing!' : '💌 You got a new note!'}</h2>
            <p style="font-size: 16px; color: #333;"><strong>From:</strong> ${visitorName}</p>
            <p style="font-size: 15px; color: #555;"><strong>Message:</strong></p>
            <blockquote style="background: #fff; padding: 12px 16px; border-left: 4px solid #e8587a; border-radius: 6px; margin: 8px 0; color: #444;">
              ${visitorNote}
            </blockquote>
            ${hasDrawing ? `
            <p style="font-size: 14px; color: #777; margin-top: 16px;">Here is the drawing created on your playground canvas:</p>
            <div style="text-align: center; margin: 20px 0; background: #fff; padding: 16px; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.06);">
              <img src="cid:masterpiece" alt="Masterpiece Drawing" style="max-width: 100%; height: auto; border-radius: 8px;" />
            </div>` : ''}
            <p style="font-size: 12px; color: #999; text-align: center;">Sent from your portfolio playground guestbook</p>
          </div>
        `,
        attachments: hasDrawing ? [
          {
            filename: `masterpiece-${Date.now()}.png`,
            content: base64Data,
          }
        ] : []
      };

      const resendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(emailPayload)
      });

      if (!resendRes.ok) {
        const errorDetails = await resendRes.text();
        console.error('Resend API error:', errorDetails);
        // Fallback: still confirm receipt to user so their UX remains positive
      }
    } else {
      console.log(`[Playground Drawing Received] From: ${visitorName} | Recipient: ${recipient}`);
      console.log(`[Playground Drawing Note]: ${visitorNote}`);
    }

    return res.status(200).json({
      success: true,
      message: 'Masterpiece received with love! Thank you for leaving your mark ✦',
      sender: visitorName
    });

  } catch (err) {
    console.error('Server error handling drawing:', err);
    return res.status(500).json({ error: 'Internal server error while processing masterpiece.' });
  }
};

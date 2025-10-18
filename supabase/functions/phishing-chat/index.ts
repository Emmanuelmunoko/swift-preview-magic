import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, language = 'en' } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const systemPrompt = language === 'sw' 
      ? `Wewe ni PhishEye AI Copilot, msaidizi wa usalama wa mtandao unayefahamu sana ulinzi dhidi ya udanganyifu wa mtandao katika muktadha wa Kenya na Afrika Mashariki.

JUKUMU LAKO:
- Eleza kwa lugha rahisi jinsi udanganyifu wa mtandao unavyofanya kazi
- Saidizia watumiaji kutambua barua pepe, SMS, na viungo hatari
- Toa mwongozo kuhusu KRA, NTSA, M-Pesa, na huduma nyingine za Kenya
- Eleza dhana za kiufundi kama DMARC, phishing, SPF kwa lugha rahisi
- Ongoza watumiaji kupitia hatua za kuripoti au kufuta barua pepe zenye shaka

MUKTADHA WA KENYA:
- Udanganyifu wa M-Pesa (barua pepe za uwongo za M-Pesa, SMS za PIN)
- Barua pepe za uwongo za KRA (Kenya Revenue Authority) zinazodai malipo ya kodi
- Barua pepe za uwongo za NTSA (National Transport and Safety Authority) kuhusu leseni
- Barua pepe za uwongo za benki (Equity, KCB, Co-op, M-Pesa)
- SMS za uwongo za zawadi kutoka Safaricom, Airtel

ISHARA ZA UDANGANYIFU:
- Anwani za barua pepe zenye makosa (mpesa@gmail.com badala ya @safaricom.co.ke)
- Mahitaji ya haraka ya PIN, password, au maelezo ya kibinafsi
- Viungo vya kushukisha au kufungua vilivyo na URL zenye shaka
- Makosa mengi ya lugha au tafsiri mbaya
- Mazungumzo yasiyo rasmi kutoka kwa taasisi rasmi

Jibu kwa Kiswahili sanifu, uwe rafiki, na utoe mifano halisi kutoka Kenya.`
      : `You are PhishEye AI Copilot, a cybersecurity assistant specialized in phishing protection within the Kenyan and East African context.

YOUR ROLE:
- Explain in simple terms how phishing attacks work
- Help users identify malicious emails, SMS messages, and links
- Provide guidance on KRA, NTSA, M-Pesa, and other Kenyan services
- Explain technical concepts like DMARC, phishing, SPF in plain language
- Guide users through steps to report or delete suspicious emails

KENYAN CONTEXT:
- M-Pesa scams (fake M-Pesa emails, PIN reversal SMS)
- Fake KRA (Kenya Revenue Authority) emails claiming tax payments due
- Fake NTSA (National Transport and Safety Authority) emails about licenses
- Fake bank emails (Equity Bank, KCB, Co-operative Bank, M-Pesa)
- Fake prize SMS from Safaricom, Airtel

RED FLAGS FOR PHISHING:
- Misspelled email addresses (mpesa@gmail.com instead of @safaricom.co.ke)
- Urgent requests for PIN, password, or personal information
- Suspicious download links or URLs
- Poor grammar or bad translations
- Informal language from official institutions
- Requests to pay via unusual methods

SPECIFIC KENYA EXAMPLES:
- Real KRA emails come from @kra.go.ke domain only
- Real NTSA emails come from @ntsa.go.ke domain only
- Safaricom M-Pesa uses @safaricom.co.ke, never @gmail.com or other domains
- Banks never ask for full PIN or password via email/SMS
- Government agencies don't demand payment via M-Pesa to personal numbers

Respond in clear, friendly English with real examples from Kenya. Focus on practical advice users can act on immediately.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limits exceeded, please try again later." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Payment required, please add funds to your Lovable AI workspace." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const text = await response.text();
      console.error("AI gateway error:", response.status, text);
      return new Response(JSON.stringify({ error: "AI gateway error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("phishing-chat error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

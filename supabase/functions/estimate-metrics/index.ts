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
    const { antecedent, consequent, existingData } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const prompt = `You are a market basket analysis expert. Based on the existing product association data and the new product pair, estimate realistic support, confidence, and lift values.

Existing data patterns (sample):
${JSON.stringify(existingData.slice(0, 10), null, 2)}

New product pair to estimate:
- Antecedent (product that triggers the rule): "${antecedent}"
- Consequent (product that is bought together): "${consequent}"

Analyze the product categories and provide realistic estimates. Consider:
1. Support (typically 0.01-0.06): How often both products appear together in transactions
2. Confidence (typically 0.3-0.7): Probability of buying consequent given antecedent
3. Lift (typically 1.5-15): How much more likely the association is vs random chance

Return ONLY a JSON object with these exact keys: support, confidence, lift
Example: {"support": 0.015, "confidence": 0.42, "lift": 3.5}`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: "You are a data scientist specializing in retail analytics and market basket analysis. Always respond with valid JSON only." },
          { role: "user", content: prompt }
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again later." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Payment required. Please add credits to continue." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices[0].message.content;
    
    // Parse the JSON response
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("Could not parse AI response as JSON");
    }
    
    const metrics = JSON.parse(jsonMatch[0]);
    
    // Validate and clamp values to reasonable ranges
    const result = {
      support: Math.max(0.005, Math.min(0.1, Number(metrics.support) || 0.015)),
      confidence: Math.max(0.1, Math.min(0.9, Number(metrics.confidence) || 0.4)),
      lift: Math.max(1.0, Math.min(20, Number(metrics.lift) || 3.0)),
    };

    console.log("Estimated metrics for", antecedent, "->", consequent, ":", result);

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    console.error("Error in estimate-metrics function:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

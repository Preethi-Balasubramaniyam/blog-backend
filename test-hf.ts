// Test script to diagnose Hugging Face API issues
import { HfInference } from '@huggingface/inference';
import dotenv from 'dotenv';

dotenv.config();

async function testHuggingFaceAPI() {
  console.log('🔍 Testing Hugging Face API...');
  
  const apiKey = process.env.HF_API_KEY;
  console.log('API Key:', apiKey ? `${apiKey.substring(0, 10)}...` : 'NOT SET');
  
  if (!apiKey || apiKey === 'your-hugging-face-api-key-here') {
    console.log('❌ HF_API_KEY not configured properly');
    return;
  }
  
  const hf = new HfInference(apiKey);
  
  // Test different models
  const modelsToTest = [
    'microsoft/DialoGPT-small',
    'gpt2',
    'distilgpt2',
    'microsoft/DialoGPT-medium'
  ];
  
  for (const model of modelsToTest) {
    try {
      console.log(`\n🔴 Testing model: ${model}`);
      
      const result = await hf.textGeneration({
        model: model,
        inputs: 'Write a blog title about artificial intelligence:',
        parameters: {
          max_new_tokens: 20,
          temperature: 0.7,
          return_full_text: false
        }
      });
      
      console.log(`✅ ${model} works!`);
      console.log('Generated:', result.generated_text);
      
    } catch (error: any) {
      console.log(`❌ ${model} failed:`, error.message);
    }
  }
}

testHuggingFaceAPI().catch(console.error);
// Test script for more reliable free models
import { HfInference } from '@huggingface/inference';
import dotenv from 'dotenv';

dotenv.config();

async function testReliableModels() {
  console.log('🔍 Testing more reliable free models...');
  
  const apiKey = process.env.HF_API_KEY;
  const hf = new HfInference(apiKey);
  
  // Test models that are more likely to have providers
  const reliableModels = [
    'meta-llama/Llama-3.2-1B-Instruct',
    'microsoft/DialoGPT-medium',
    'bigscience/bloomz-560m',
    'google/flan-t5-small',
    'HuggingFaceH4/zephyr-7b-beta'
  ];
  
  for (const model of reliableModels) {
    try {
      console.log(`\n🔴 Testing model: ${model}`);
      
      const result = await hf.textGeneration({
        model: model,
        inputs: 'Generate a blog title about: Living in India',
        parameters: {
          max_new_tokens: 30,
          temperature: 0.7,
          return_full_text: false
        }
      });
      
      console.log(`✅ ${model} works!`);
      console.log('Generated:', result.generated_text?.substring(0, 100));
      break; // Stop at first working model
      
    } catch (error: any) {
      console.log(`❌ ${model} failed:`, error.message.substring(0, 80) + '...');
    }
  }
}

testReliableModels().catch(console.error);
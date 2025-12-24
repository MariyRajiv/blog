<?php

namespace Database\Seeders;

use App\Models\Article;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Create sample articles for testing
        $articles = [
            [
                'title' => 'Introduction to AI Chatbots',
                'content' => '<p>Artificial Intelligence chatbots have revolutionized the way businesses interact with their customers. These intelligent systems can handle customer queries 24/7, providing instant responses and improving customer satisfaction.</p><p>In this article, we explore the fundamentals of AI chatbots, their benefits, and how they are transforming customer service across industries.</p><p>Key benefits include reduced response times, cost savings, and the ability to handle multiple conversations simultaneously.</p>',
                'excerpt' => 'Explore how AI chatbots are transforming customer service and business operations.',
                'author' => 'BeyondChats Team',
                'original_url' => 'https://beyondchats.com/blog/intro-ai-chatbots',
            ],
            [
                'title' => 'Best Practices for Customer Engagement',
                'content' => '<p>Customer engagement is crucial for business success. Effective engagement strategies can lead to increased customer loyalty, higher conversion rates, and improved brand reputation.</p><p>In this comprehensive guide, we cover the best practices for engaging with customers across multiple channels, including chat, email, and social media.</p><p>Learn how to personalize interactions, respond promptly, and create meaningful connections with your audience.</p>',
                'excerpt' => 'Learn the best practices for engaging with customers and building lasting relationships.',
                'author' => 'Marketing Team',
                'original_url' => 'https://beyondchats.com/blog/customer-engagement',
            ],
            [
                'title' => 'The Future of Conversational AI',
                'content' => '<p>Conversational AI is evolving rapidly, with new advancements in natural language processing and machine learning. The future promises even more sophisticated chatbots that can understand context, emotion, and intent.</p><p>This article explores upcoming trends in conversational AI, including voice assistants, multi-modal interactions, and integration with IoT devices.</p><p>Businesses that adopt these technologies early will have a competitive advantage in delivering exceptional customer experiences.</p>',
                'excerpt' => 'Discover the future trends in conversational AI and how they will shape customer interactions.',
                'author' => 'Tech Team',
                'original_url' => 'https://beyondchats.com/blog/future-conversational-ai',
            ],
        ];

        foreach ($articles as $articleData) {
            Article::create([
                'title' => $articleData['title'],
                'slug' => Str::slug($articleData['title']),
                'content' => $articleData['content'],
                'excerpt' => $articleData['excerpt'],
                'author' => $articleData['author'],
                'original_url' => $articleData['original_url'],
                'published_at' => now()->subDays(rand(1, 30)),
            ]);
        }
    }
}

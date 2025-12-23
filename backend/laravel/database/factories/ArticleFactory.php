<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class ArticleFactory extends Factory
{
    public function definition(): array
    {
        return [
            'title' => fake()->sentence(6),
            'content' => fake()->paragraphs(3, true),
            'url' => fake()->unique()->url(),
            'source' => fake()->randomElement(['beyondchats', 'google']),
            'author' => fake()->name(),
            'published_at' => fake()->dateTimeBetween('-1 year', 'now'),
            'scraped_at' => now(),
            'is_updated' => false,
        ];
    }

    public function beyondchats(): static
    {
        return $this->state(fn (array $attributes) => [
            'source' => 'beyondchats',
        ]);
    }

    public function google(): static
    {
        return $this->state(fn (array $attributes) => [
            'source' => 'google',
        ]);
    }
}

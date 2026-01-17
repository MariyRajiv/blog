<?php

namespace Tests\Feature;

use App\Models\Article;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\WithFaker;
use Tests\TestCase;

class ArticleApiTest extends TestCase
{
    use RefreshDatabase, WithFaker;

    protected function setUp(): void
    {
        parent::setUp();

        Article::factory()->count(5)->create();
    }

    public function test_can_list_all_articles(): void
    {
        $response = $this->getJson('/api/articles');

        $response->assertOk()
            ->assertJsonStructure([
                'data',
                'links',
                'meta',
            ])
            ->assertJsonPath('data.*.id')
            ->assertJsonPath('data.*.title')
            ->assertJsonPath('data.*.url');
    }

    public function test_can_get_single_article(): void
    {
        $article = Article::first();

        $response = $this->getJson("/api/articles/{$article->id}");

        $response->assertOk()
            ->assertJsonStructure([
                'success',
                'data' => [
                    'id',
                    'title',
                    'content',
                    'url',
                    'source',
                    'author',
                    'published_at',
                    'scraped_at',
                    'is_updated',
                    'created_at',
                    'updated_at',
                ],
            ])
            ->assertJsonPath('data.id', $article->id)
            ->assertJsonPath('data.title', $article->title);
    }

    public function test_returns_404_for_nonexistent_article(): void
    {
        $response = $this->getJson('/api/articles/non-existent-id');

        $response->assertNotFound()
            ->assertJsonStructure([
                'success',
                'message',
                'error',
            ])
            ->assertJsonPath('success', false)
            ->assertJsonPath('message', 'Article not found');
    }

    public function test_can_create_article(): void
    {
        $payload = [
            'title' => $this->faker->sentence(),
            'content' => $this->faker->paragraph(),
            'url' => $this->faker->url(),
            'source' => 'beyondchats',
            'author' => $this->faker->name(),
        ];

        $response = $this->postJson('/api/articles', $payload);

        $response->assertCreated()
            ->assertJsonStructure([
                'success',
                'message',
                'data' => [
                    'id',
                    'title',
                    'url',
                ],
            ])
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.title', $payload['title']);

        $this->assertDatabaseHas('articles', [
            'url' => $payload['url'],
        ]);
    }

    public function test_can_update_article(): void
    {
        $article = Article::first();
        $newTitle = 'Updated Title';

        $response = $this->putJson("/api/articles/{$article->id}", [
            'title' => $newTitle,
        ]);

        $response->assertOk()
            ->assertJsonPath('data.title', $newTitle)
            ->assertJsonPath('success', true);

        $this->assertDatabaseHas('articles', [
            'id' => $article->id,
            'title' => $newTitle,
            'is_updated' => true,
        ]);
    }

    public function test_can_delete_article(): void
    {
        $article = Article::first();

        $response = $this->deleteJson("/api/articles/{$article->id}");

        $response->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Article deleted successfully');

        $this->assertDatabaseMissing('articles', [
            'id' => $article->id,
        ]);
    }

    public function test_articles_can_be_filtered_by_source(): void
    {
        Article::factory()->create(['source' => 'google']);

        $response = $this->getJson('/api/articles?source=beyondchats');

        $response->assertOk()
            ->assertJsonPath('meta.total', 5);
    }

    public function test_articles_pagination_works(): void
    {
        $response = $this->getJson('/api/articles?per_page=2');

        $response->assertOk()
            ->assertJsonPath('meta.per_page', 2)
            ->assertJsonPath('meta.total', 5)
            ->assertJsonPath('data', 2);
    }

    public function test_create_validates_required_fields(): void
    {
        $response = $this->postJson('/api/articles', []);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['title', 'content', 'url']);
    }

    public function test_create_validates_unique_url(): void
    {
        $existingArticle = Article::first();

        $response = $this->postJson('/api/articles', [
            'title' => 'New Article',
            'content' => 'Content',
            'url' => $existingArticle->url,
        ]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['url']);
    }
}

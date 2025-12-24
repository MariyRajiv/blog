<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('articles', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('slug')->unique();
            $table->text('excerpt')->nullable();
            $table->longText('content');
            $table->longText('enriched_content')->nullable();
            $table->string('original_url')->nullable();
            $table->string('featured_image')->nullable();
            $table->string('author')->nullable();
            $table->boolean('is_enriched')->default(false);
            $table->timestamp('published_at')->nullable();
            $table->timestamp('enriched_at')->nullable();
            $table->json('meta_data')->nullable();
            $table->timestamps();

            $table->index('is_enriched');
            $table->index('published_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('articles');
    }
};

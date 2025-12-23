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
            $table->uuid('id')->primary();
            $table->string('title');
            $table->text('content');
            $table->string('url')->unique();
            $table->string('source')->default('beyondchats');
            $table->string('author')->nullable();
            $table->timestamp('published_at')->nullable();
            $table->timestamp('scraped_at');
            $table->boolean('is_updated')->default(false);
            $table->timestamps();

            $table->index('source');
            $table->index('published_at');
            $table->index('scraped_at');
            $table->index(['source', 'published_at']);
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

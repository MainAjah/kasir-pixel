<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    use RefreshDatabase;

    /** Tahap B7: "/" tidak lagi halaman sambutan; tamu diarahkan ke login. */
    public function test_returns_a_successful_response()
    {
        $response = $this->get(route('home'));

        $response->assertRedirect(route('login'));
    }
}

<?php

namespace App\Http\Controllers;

use App\Http\Requests\StorePostRequest;
use App\Http\Requests\UpdatePostRequest;
use App\Models\Post;

class PostController extends Controller
{
    // GET /api/posts - semua artikel
    public function index()
    {
        return response()->json(Post::latest()->get());
    }

    // POST /api/posts - tambah artikel
    public function store(StorePostRequest $request)
    {
        $post = Post::create($request->validated());
        return response()->json($post, 201);
    }

    // GET /api/posts/{id} - satu artikel
    public function show($id)
    {
        return response()->json($this->findPost($id));
    }

    // PATCH /api/posts/{id} - ubah artikel
    public function update(UpdatePostRequest $request, $id)
    {
        $post = $this->findPost($id);
        $post->update($request->validated());
        return response()->json($post);
    }

    // DELETE /api/posts/{id} - hapus artikel
    public function destroy($id)
    {
        $this->findPost($id)->delete();
        return response()->json(['message' => 'Post berhasil dihapus']);
    }

    // Mencari artikel, jika tidak ada kirim 404
    private function findPost($id)
    {
        $post = Post::find($id);
        if (! $post) {
            abort(404, 'Post tidak ditemukan');
        }
        return $post;
    }
}

<?php

namespace App\Http\Controllers;

use App\Models\Document;
use App\Http\Requests\Document\StoreDocumentRequest;
use App\Http\Requests\Document\UpdateDocumentRequest;
use App\DTOs\Document\DocumentData;
use App\Actions\Document\CreateDocumentAction;
use App\Actions\Document\UpdateDocumentAction;
use App\Actions\Document\DeleteDocumentAction;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DocumentController extends Controller
{
    /**
     * Display a listing of the documents.
     */
    public function index(Request $request)
    {
        $user = auth()->user();
        $query = Document::with('author');

        if ($user->role === 'warga') {
            $query->whereIn('type', ['surat_edaran', 'notulen_rapat']);
        }

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('document_number', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($request->filled('type')) {
            $query->where('type', $request->input('type'));
        }

        $documents = $query->latest()->paginate(10)->withQueryString();

        return Inertia::render('documents/index', [
            'documents' => $documents,
            'filters' => $request->only(['search', 'type']),
        ]);
    }

    /**
     * Store a newly created document in storage.
     */
    public function store(StoreDocumentRequest $request, CreateDocumentAction $action)
    {
        $dto = DocumentData::fromArray($request->validated(), auth()->id());
        $action->execute($dto);

        return redirect()->route('documents.index')
            ->with('success', 'Arsip dokumen/notulen berhasil ditambahkan.');
    }

    /**
     * Update the specified document in storage.
     */
    public function update(UpdateDocumentRequest $request, Document $document, UpdateDocumentAction $action)
    {
        $dto = DocumentData::fromArray($request->validated());
        $action->execute($document, $dto);

        return redirect()->route('documents.index')
            ->with('success', 'Arsip dokumen/notulen berhasil diperbarui.');
    }

    /**
     * Remove the specified document from storage.
     */
    public function destroy(Document $document, DeleteDocumentAction $action)
    {
        $action->execute($document);

        return redirect()->route('documents.index')
            ->with('success', 'Arsip dokumen berhasil dihapus.');
    }
}

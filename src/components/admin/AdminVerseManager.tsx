import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Edit2, Trash2, Search, Save, X, Download, Upload } from 'lucide-react';
import { api, Verse, Category, downloadBackup, importBackupFile } from '../../api';

const BIBLE_BOOKS = [
  'Genesis', 'Exodus', 'Leviticus', 'Numbers', 'Deuteronomy',
  'Joshua', 'Judges', 'Ruth', '1 Samuel', '2 Samuel', '1 Kings', '2 Kings',
  '1 Chronicles', '2 Chronicles', 'Ezra', 'Nehemiah', 'Esther', 'Job',
  'Psalm', 'Proverbs', 'Ecclesiastes', 'Song of Songs', 'Isaiah', 'Jeremiah',
  'Lamentations', 'Ezekiel', 'Daniel', 'Hosea', 'Joel', 'Amos', 'Obadiah',
  'Jonah', 'Micah', 'Nahum', 'Habakkuk', 'Zephaniah', 'Haggai', 'Zechariah', 'Malachi',
  'Matthew', 'Mark', 'Luke', 'John', 'Acts', 'Romans', '1 Corinthians', '2 Corinthians',
  'Galatians', 'Ephesians', 'Philippians', 'Colossians', '1 Thessalonians', '2 Thessalonians',
  '1 Timothy', '2 Timothy', 'Titus', 'Philemon', 'Hebrews', 'James', '1 Peter', '2 Peter',
  '1 John', '2 John', '3 John', 'Jude', 'Revelation'
];

interface AdminVerseManagerProps {
  onDataChange?: () => void;
}

export default function AdminVerseManager({ onDataChange }: AdminVerseManagerProps = {}) {
  const [verses, setVerses] = useState<Verse[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [saving, setSaving] = useState(false);
  const [keepReference, setKeepReference] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingVerse, setEditingVerse] = useState<Verse | null>(null);
  const [formData, setFormData] = useState({
    book: 'John',
    chapter: 1,
    verse: 1,
    text: '',
    category: '',
    reflection: '',
    meanTime: 3,
    isActive: true,
  });
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    loadVerses();
    loadCategories();
  }, []);

  const loadVerses = async () => {
    try {
      setVerses(await api.listVerses());
    } catch (error) {
      showNotification('error', error instanceof Error ? error.message : 'Failed to load verses');
    }
  };

  const loadCategories = async () => {
    try {
      setCategories(await api.listCategories());
    } catch { /* shown by loadVerses */ }
  };

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleOpenForm = (verse?: Verse) => {
    if (verse) {
      setEditingVerse(verse);
      // Ranges like "Matthew 6:7-8" can't be rebuilt from book/chapter/verse, so keep them unless those change
      setKeepReference(verse.reference !== `${verse.book} ${verse.chapter}:${verse.verse}` ? verse.reference : null);
      setFormData({
        book: verse.book,
        chapter: verse.chapter,
        verse: verse.verse,
        text: verse.text,
        category: verse.category,
        reflection: verse.reflection,
        meanTime: verse.meanTime,
        isActive: verse.isActive !== undefined ? verse.isActive : true,
      });
    } else {
      setEditingVerse(null);
      setKeepReference(null);
      setFormData({
        book: 'John',
        chapter: 1,
        verse: 1,
        text: '',
        category: categories[0]?.name || '',
        reflection: '',
        meanTime: 3,
        isActive: true,
      });
    }
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingVerse(null);
      setFormData({
        book: 'John',
        chapter: 1,
        verse: 1,
        text: '',
        category: categories[0]?.name || '',
        reflection: '',
        meanTime: 3,
        isActive: true,
      });
  };

  const generateReference = (book: string, chapter: number, verse: number): string => {
    return `${book} ${chapter}:${verse}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.text.trim()) {
      showNotification('error', 'Verse text is required');
      return;
    }
    if (!formData.category) {
      showNotification('error', 'Category is required');
      return;
    }
    if (formData.chapter < 1 || formData.verse < 1) {
      showNotification('error', 'Chapter and verse numbers must be at least 1');
      return;
    }

    setSaving(true);
    try {
      const unchangedLocation = editingVerse && editingVerse.book === formData.book &&
        editingVerse.chapter === formData.chapter && editingVerse.verse === formData.verse;
      const reference = unchangedLocation && keepReference
        ? keepReference
        : generateReference(formData.book, formData.chapter, formData.verse);

      if (editingVerse) {
        await api.updateVerse(editingVerse.id, {
          book: formData.book,
          chapter: formData.chapter,
          verse: formData.verse,
          text: formData.text,
          category: formData.category,
          reflection: formData.reflection,
          reference,
          meanTime: formData.meanTime,
          isActive: formData.isActive,
        });
        showNotification('success', 'Verse updated successfully');
      } else {
        await api.addVerse({
          book: formData.book,
          chapter: formData.chapter,
          verse: formData.verse,
          text: formData.text,
          category: formData.category,
          reflection: formData.reflection,
          reference,
          meanTime: formData.meanTime,
          isActive: formData.isActive,
        });
        showNotification('success', 'Verse added successfully');
      }
      await loadVerses();
      handleCloseForm();
      onDataChange?.();
    } catch (error) {
      showNotification('error', error instanceof Error ? error.message : 'Failed to save verse');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.deleteVerse(id);
      showNotification('success', 'Verse deleted successfully');
      await loadVerses();
      setDeleteConfirm(null);
      onDataChange?.();
    } catch (error) {
      showNotification('error', error instanceof Error ? error.message : 'Failed to delete verse');
    }
  };

  const handleExport = async () => {
    try {
      await downloadBackup();
      showNotification('success', 'Data exported successfully');
    } catch (error) {
      showNotification('error', error instanceof Error ? error.message : 'Failed to export data');
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const r = await importBackupFile(file);
      showNotification('success', `Imported ${r.categories} categories and ${r.verses} verses`);
      await Promise.all([loadVerses(), loadCategories()]);
      onDataChange?.();
    } catch (error) {
      showNotification('error', error instanceof Error ? error.message : 'Failed to import data');
    }
  };

  const filteredVerses = verses.filter(verse => {
    const matchesSearch = 
      verse.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
      verse.reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
      verse.book.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !filterCategory || verse.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const totalPages = Math.ceil(filteredVerses.length / itemsPerPage);
  const paginatedVerses = filteredVerses.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-800">Verse Management</h2>
          <p className="text-gray-600 mt-1">Manage Bible verses and reflections</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm sm:text-base"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Export</span>
          </button>
          <label className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors cursor-pointer text-sm sm:text-base">
            <Upload className="w-4 h-4" />
            <span className="hidden sm:inline">Import</span>
            <input type="file" accept=".json" onChange={handleImport} className="hidden" />
          </label>
          <button
            onClick={() => handleOpenForm()}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-lg hover:from-amber-600 hover:to-orange-600 transition-colors text-sm sm:text-base"
          >
            <Plus className="w-4 h-4" />
            <span>Add Verse</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search verses..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
          />
        </div>
        <select
          value={filterCategory}
          onChange={(e) => {
            setFilterCategory(e.target.value);
            setCurrentPage(1);
          }}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.name}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {/* Notification */}
      {notification && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-4 rounded-lg ${
            notification.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-rose-50 text-rose-700'
          }`}
        >
          {notification.message}
        </motion.div>
      )}

      {/* Verses List */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
        {/* Phone: cards */}
        <ul className="md:hidden divide-y divide-gray-200">
          {paginatedVerses.map((verse) => (
            <li key={verse.id} className={`p-4 ${verse.isActive === false ? 'opacity-60' : ''}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-amber-600">{verse.reference}</span>
                    {verse.isActive === false && (
                      <span className="px-1.5 py-0.5 text-xs font-medium bg-gray-200 text-gray-600 rounded">Inactive</span>
                    )}
                  </div>
                  <span className="inline-block mt-1 px-2 py-0.5 text-xs font-medium bg-amber-100 text-amber-700 rounded-full">{verse.category}</span>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button onClick={() => handleOpenForm(verse)} className="p-2.5 text-amber-600 hover:bg-amber-50 rounded-lg" aria-label="Edit">
                    <Edit2 className="w-5 h-5" />
                  </button>
                  <button onClick={() => setDeleteConfirm(verse.id)} className="p-2.5 text-rose-600 hover:bg-rose-50 rounded-lg" aria-label="Delete">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <p className="mt-2 text-sm text-gray-800 line-clamp-3">{verse.text}</p>
            </li>
          ))}
        </ul>

        {/* Tablet/desktop: table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Reference</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Category</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Verse Text</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Time</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-700 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {paginatedVerses.map((verse) => (
                <tr key={verse.id} className={`hover:bg-gray-50 ${verse.isActive === false ? 'opacity-60' : ''}`}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="text-sm font-semibold text-amber-600">{verse.reference}</div>
                      {verse.isActive === false && (
                        <span className="px-1.5 py-0.5 text-xs font-medium bg-gray-200 text-gray-600 rounded">Inactive</span>
                      )}
                    </div>
                    <div className="text-xs text-gray-500">{verse.book}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-1 text-xs font-medium bg-amber-100 text-amber-700 rounded-full">
                      {verse.category}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-sm text-gray-800 line-clamp-2">{verse.text}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-gray-600">{verse.meanTime} min</span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => handleOpenForm(verse)}
                        className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(verse.id)}
                        className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {paginatedVerses.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-600">
              {searchTerm || filterCategory ? 'No verses found matching your filters.' : 'No verses yet. Add your first verse!'}
            </p>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-4 py-3 border-t border-gray-200 flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="text-sm text-gray-600">
              Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredVerses.length)} of {filteredVerses.length} verses
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                Previous
              </button>
              <span className="px-3 py-1 text-sm text-gray-700">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="px-3 py-1 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Form Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto"
          >
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-800">
                {editingVerse ? 'Edit Verse' : 'Add New Verse'}
              </h3>
              <button
                onClick={handleCloseForm}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Book *
                  </label>
                  <select
                    value={formData.book}
                    onChange={(e) => setFormData({ ...formData, book: e.target.value })}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                  >
                    {BIBLE_BOOKS.map((book) => (
                      <option key={book} value={book}>
                        {book}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Chapter *
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.chapter}
                    onChange={(e) => setFormData({ ...formData, chapter: parseInt(e.target.value) || 1 })}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Verse *
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.verse}
                    onChange={(e) => setFormData({ ...formData, verse: parseInt(e.target.value) || 1 })}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Verse Text *
                </label>
                <textarea
                  value={formData.text}
                  onChange={(e) => setFormData({ ...formData, text: e.target.value })}
                  required
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                  placeholder="Enter the full verse text..."
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                  >
                    <option value="">Select a category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Mean Time (minutes) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    value={formData.meanTime}
                    onChange={(e) => setFormData({ ...formData, meanTime: parseInt(e.target.value) || 3 })}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reflection / Meaning
                </label>
                <textarea
                  value={formData.reflection}
                  onChange={(e) => setFormData({ ...formData, reflection: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                  placeholder="Add a reflection or explanation of this verse..."
                />
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                <p className="text-sm text-gray-700">
                  <strong>Reference:</strong> {generateReference(formData.book, formData.chapter, formData.verse)}
                </p>
              </div>

              <div>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="w-4 h-4 text-amber-600 border-gray-300 rounded focus:ring-amber-500"
                  />
                  <span className="text-sm font-medium text-gray-700">Verse is active (visible to users)</span>
                </label>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={handleCloseForm}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-lg hover:from-amber-600 hover:to-orange-600 transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <Save className="w-4 h-4" />
                  {editingVerse ? 'Update Verse' : 'Add Verse'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full"
          >
            <h3 className="text-xl font-bold text-gray-800 mb-2">Confirm Delete</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this verse? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="flex-1 px-4 py-2 bg-rose-500 text-white rounded-lg hover:bg-rose-600 transition-colors"
              >
                Delete
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}


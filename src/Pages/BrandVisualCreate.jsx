import React, { useState } from 'react';
import { Upload, Save, X, CheckCircle, Edit2, Trash2 } from 'lucide-react';

export default function BrandVisualCreate() {
  const [brandName, setBrandName] = useState('');
  const [sequence, setSequence] = useState('1');
  const [uploadedSlides, setUploadedSlides] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [modalImage, setModalImage] = useState(null);

  const brands = [
    'PATANJALI', 'HIMALAYA', 'DABUR', 'EMAMI', 
    'ZANDU', 'BAIDYANATH', 'OTHER'
  ];

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      const formData = new FormData();
      files.forEach(file => {
        formData.append('slides', file);
      });

      const uploadRes = await fetch('https://anshul95-image-namer.hf.space/upload_brand_slides', {
        method: 'POST',
        body: formData
      });

      const uploadData = await uploadRes.json();
      
      if (uploadData.error) {
        setError(uploadData.error);
        setLoading(false);
        return;
      }

      console.log('Uploaded Files:', uploadData.results);
      setUploadedSlides(uploadData.results);
      setLoading(false);

    } catch (err) {
      console.error('Upload Error:', err);
      setError('Failed to upload images. Check console.');
      setLoading(false);
    }
  };

  const handleTextChange = (index, newText) => {
    const updated = [...uploadedSlides];
    updated[index].text = newText;
    setUploadedSlides(updated);
  };

  const removeSlide = (index) => {
    const updated = uploadedSlides.filter((_, i) => i !== index);
    setUploadedSlides(updated);
  };

  const handleSave = async () => {
    if (!brandName) {
      setError('Please select a brand name');
      return;
    }

    if (uploadedSlides.length === 0) {
      setError('Please upload at least one slide');
      return;
    }

    const hasEmptyText = uploadedSlides.some(slide => !slide.text.trim());
    if (hasEmptyText) {
      setError('All image names must be filled');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const savePayload = {
        brandName: brandName,
        slides: uploadedSlides,
        sequence: parseInt(sequence)
      };

      console.log('SAVING BRAND VISUAL');
      console.log('Brand Name:', brandName);
      console.log('Sequence:', sequence);
      console.log('Total Slides:', uploadedSlides.length);
      console.log('Slides Data:', uploadedSlides.map((s, i) => ({
        order: i + 1,
        text: s.text,
        filename: s.filename
      })));

      const saveRes = await fetch('https://anshul95-image-namer.hf.space/save_brand_visual', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(savePayload)
      });

      if (saveRes.ok) {
        const blob = await saveRes.blob();
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${brandName.replace(/\s+/g, '_')}_slides.zip`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        setSuccess(true);
        setLoading(false);

        console.log('SAVED SUCCESSFULLY! Files downloaded.');

        setTimeout(() => {
          resetForm();
        }, 3000);

      } else {
        const errData = await saveRes.json();
        setError(errData.error || 'Failed to save');
        setLoading(false);
      }

    } catch (err) {
      console.error('Save Error:', err);
      setError('Something went wrong. Check console.');
      setLoading(false);
    }
  };

  const resetForm = () => {
    setBrandName('');
    setSequence('1');
    setUploadedSlides([]);
    setSuccess(false);
    setError('');
    const fileInput = document.getElementById('fileInput');
    if (fileInput) fileInput.value = '';
  };

  const closeModal = (e) => {
    if (e) e.stopPropagation();
    setModalImage(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h1 className="text-3xl font-bold text-blue-600 text-center">
            Brand Wise Visual Create
          </h1>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8">
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 flex items-center justify-between">
              <span>{error}</span>
              <X className="cursor-pointer" onClick={() => setError('')} />
            </div>
          )}

          {success && (
            <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4 flex items-center">
              <CheckCircle className="mr-2" />
              <span>Brand visual saved successfully! Files downloaded.</span>
            </div>
          )}

          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <label className="bg-blue-600 text-white px-6 py-3 rounded-md font-semibold min-w-[200px] text-center">
                Brand Name
              </label>
              <select
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select Brand</option>
                {brands.map(brand => (
                  <option key={brand} value={brand}>{brand}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-4">
              <label className="bg-blue-600 text-white px-6 py-3 rounded-md font-semibold min-w-[200px] text-center">
                Sequence of Slide
              </label>
              <select
                value={sequence}
                onChange={(e) => setSequence(e.target.value)}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {[...Array(10)].map((_, i) => (
                  <option key={i + 1} value={i + 1}>{i + 1}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-4">
              <label className="bg-blue-600 text-white px-6 py-3 rounded-md font-semibold min-w-[200px] text-center">
                Slide Image
              </label>
              <div className="flex-1">
                <label className="flex items-center justify-center px-4 py-3 border-2 border-dashed border-gray-300 rounded-md cursor-pointer hover:border-blue-500 transition">
                  <Upload className="mr-2" />
                  <span>
                    {uploadedSlides.length > 0 
                      ? `${uploadedSlides.length} file(s) uploaded` 
                      : 'Choose Files'}
                  </span>
                  <input
                    id="fileInput"
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                    disabled={loading}
                  />
                </label>
              </div>
            </div>

            {loading && !uploadedSlides.length && (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              </div>
            )}
          </div>

          {uploadedSlides.length > 0 && (
            <div className="mt-8 pt-8 border-t border-gray-200">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-gray-800">
                  Preview & Edit Image Names
                </h3>
                <span className="text-gray-600 font-semibold">
                  Total: {uploadedSlides.length} slides
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {uploadedSlides.map((slide, index) => (
                  <div key={slide.id} className="border-2 border-gray-300 rounded-lg overflow-hidden shadow-md hover:shadow-xl transition">
                    <div className="relative">
                      <img 
                        src={`https://anshul95-image-namer.hf.space/${slide.preview}`}
                        alt={`Slide ${index + 1}`}
                        className="w-full h-48 object-cover cursor-pointer"
                        onClick={() => setModalImage(`https://anshul95-image-namer.hf.space/${slide.preview}`)}
                      />
                      <button
                        onClick={() => removeSlide(index)}
                        className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white p-2 rounded-full shadow-lg transition"
                        title="Remove"
                      >
                        <Trash2 size={16} />
                      </button>
                      <div className="absolute top-2 left-2 bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
                        Slide {index + 1}
                      </div>
                    </div>
                    
                    <div className="p-4 bg-gray-50">
                      <label className="block text-xs font-semibold text-gray-600 mb-2 flex items-center">
                        <Edit2 size={14} className="mr-1" />
                        Image Name
                      </label>
                      <input
                        type="text"
                        value={slide.text}
                        onChange={(e) => handleTextChange(index, e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Enter image name"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-center mt-8">
                <button
                  onClick={handleSave}
                  disabled={loading}
                  className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 px-16 rounded-md transition flex items-center gap-2 disabled:bg-gray-400 disabled:cursor-not-allowed text-lg shadow-lg"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={20} />
                      Save
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {modalImage && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50"
          onClick={closeModal}
        >
          <div className="relative max-w-4xl max-h-[90vh] p-4">
            <img 
              src={modalImage} 
              alt="Enlarged" 
              className="max-w-full max-h-full object-contain" 
            />
            <button
              onClick={closeModal}
              className="absolute -top-4 -right-4 bg-white rounded-full p-3 shadow-lg hover:bg-gray-100 transition z-10"
            >
              <X size={24} className="text-gray-800" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
const mongoose = require('mongoose');

const publicationSchema = new mongoose.Schema({
  title_en:       { type: String, default: null },
  title_hi:       { type: String, default: null },
  description_en: { type: String, default: null },
  description_hi: { type: String, default: null },
  cover_url:      { type: String, default: null },
  cover_file_id:  { type: mongoose.Schema.Types.ObjectId, default: null },
  cover_type:     { type: String, default: null }, // 'image' | 'pdf'
  cover_filename: { type: String, default: null },
  pdf_url:        { type: String, default: null },
  pdf_file_id:    { type: mongoose.Schema.Types.ObjectId, default: null },
  pdf_filename:   { type: String, default: null },
  pdf_size:       { type: Number, default: null },
}, { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } });

module.exports = mongoose.model('Publication', publicationSchema);

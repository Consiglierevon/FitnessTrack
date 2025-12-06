import multer from 'multer'
import path from 'path'
import fs from 'fs'
import sharp from 'sharp'

const uploadDir = './public/uploads'
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true })
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir)
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname))
  }
})

export const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase())
    const mimetype = allowedTypes.test(file.mimetype)
    
    if (mimetype && extname) {
      return cb(null, true)
    } else {
      cb(new Error('Only images are allowed'))
    }
  }
})

export async function processImage(filePath, options = {}) {
  const { width = 800, height = 600, fit = 'cover' } = options
  
  const processedPath = filePath.replace(/(\.[\w\d]+)$/, '-processed$1')
  
  await sharp(filePath)
    .resize(width, height, { fit })
    .jpeg({ quality: 80 })
    .toFile(processedPath)
    
  return processedPath
}

export function deleteFile(filePath) {
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath)
  }
}
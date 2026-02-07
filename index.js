const express = require('express')
const path = require("path")
const multer = require("multer")
const fs = require("fs");
const { PDFDocument } = require("pdf-lib");
const app = express()
const port = 80


app.use(express.static('public'))

// const storage = multer.diskStorage({
//   destination: (req, file, cb) => {
//     cb(null, "uploads/"); // save in uploads folder
//   },
//   filename: (req, file, cb) => {
//     // Keep original name OR generate unique name with extension
//     cb(null, Date.now() + "-" + file.originalname);
//   }
// });
// const upload = multer({storage : storage})

const upload = multer({ dest: "uploads/" });
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname,"/public/index.html"))
})

app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname,"/public/login.html"))
})

app.get('/signup', (req, res) => {
  res.sendFile(path.join(__dirname,"/public/signup.html"))
})

app.get('/merge-pdf', (req, res) => {
  res.sendFile(path.join(__dirname,"/public/merge-pdf.html"))
})

app.get('/split-pdf', (req, res) => {
  res.sendFile(path.join(__dirname,"/public/split-pdf.html"))
})

app.post("/merge-pdf", upload.array("pdfs", 10), async (req, res) => {
  try {
    // Create a new empty PDF
    const mergedPdf = await PDFDocument.create();

    for (let file of req.files) {
      // Load each uploaded PDF
      const pdfBytes = fs.readFileSync(file.path);
      const pdf = await PDFDocument.load(pdfBytes);

      // Copy all pages from this PDF into mergedPdf
      const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
      copiedPages.forEach((page) => mergedPdf.addPage(page));
    }

    // Save the merged PDF
    const mergedPdfBytes = await mergedPdf.save();

    // Create a file name
    const outputPath = `uploads/merged-${Date.now()}.pdf`;
    fs.writeFileSync(outputPath, mergedPdfBytes);
    res.download(`./${outputPath}`, ()=>{
      req.files.forEach(file => {
        fs.unlink(file.path, err => {
          if (err) console.error("Failed to delete:", file.path);
        });
      });
      fs.unlink(`./${outputPath}`, err=>{
          if(err) console.error("Falied to delete merged file")
        })
    })

  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Error merging PDFs" });
  }

});


app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
const express = require("express");
const multer = require("multer");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const { PDFParse } = require("pdf-parse");
const { Document, Packer, Paragraph, TextRun } = require("docx");

const app = express();
const PORT = 3000;

const uploadDir = path.join(__dirname, "uploads");
const outputDir = path.join(__dirname, "outputs");

fs.mkdirSync(uploadDir, { recursive: true });
fs.mkdirSync(outputDir, { recursive: true });

const upload = multer({
  dest: uploadDir,
  limits: {
    fileSize: 20 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new Error("PDF files only"));
    }
  }
});

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
    service: "NexToolia PDF Tools"
  });
});

app.post("/api/pdf-to-word", upload.single("pdf"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      ok: false,
      error: "لم يتم رفع ملف PDF"
    });
  }

  let parser;

  try {
    const pdfBuffer = fs.readFileSync(req.file.path);

    parser = new PDFParse({
      data: pdfBuffer
    });

    const result = await parser.getText();

    const text = (result.text || "").trim();

    if (!text) {
      return res.status(422).json({
        ok: false,
        error: "لم يتم العثور على نص داخل ملف PDF. قد يكون الملف عبارة عن صور ممسوحة ضوئيًا."
      });
    }

    const paragraphs = text
      .split(/\r?\n/)
      .map(line => line.trim())
      .filter(Boolean)
      .map(
        line =>
          new Paragraph({
            children: [
              new TextRun({
                text: line
              })
            ]
          })
      );

    const document = new Document({
      sections: [
        {
          properties: {},
          children: paragraphs
        }
      ]
    });

    const outputName =
      path.basename(req.file.originalname, path.extname(req.file.originalname)) +
      ".docx";

    const outputPath = path.join(outputDir, `${Date.now()}-${outputName}`);

    const buffer = await Packer.toBuffer(document);

    fs.writeFileSync(outputPath, buffer);

    res.download(outputPath, outputName, err => {
      if (err) {
        console.error("Download error:", err);
      }

      fs.unlink(outputPath, () => {});
    });
  } catch (error) {
    console.error("PDF to Word error:", error);

    res.status(500).json({
      ok: false,
      error: "حدث خطأ أثناء تحويل ملف PDF إلى Word"
    });
  } finally {
    if (parser) {
      try {
        await parser.destroy();
      } catch {}
    }

    try {
      fs.unlinkSync(req.file.path);
    } catch {}
  }
});

app.use((err, req, res, next) => {
  console.error(err);

  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      ok: false,
      error: "حجم الملف كبير أو حدث خطأ أثناء رفع الملف"
    });
  }

  res.status(400).json({
    ok: false,
    error: err.message || "حدث خطأ غير متوقع"
  });
});

app.listen(PORT, () => {
  console.log(
    `NexToolia PDF server running on http://localhost:${PORT}`
  );
});
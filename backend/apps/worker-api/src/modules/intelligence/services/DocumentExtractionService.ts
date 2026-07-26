// src/modules/intelligence/services/DocumentExtractionService.ts
import { Logger } from '../../../lib/logger/logger.service';

export interface ExtractedData {
  text: string;
  formulas: string[];
  tables: Record<string, any>[];
  images: string[];
  pageCount: number;
}

export interface IDocumentExtractor {
  supports(mimeType: string): boolean;
  extract(data: ArrayBuffer, mimeType: string, apiKey?: string): Promise<ExtractedData>;
}

export class TxtExtractor implements IDocumentExtractor {
  public supports(mimeType: string): boolean {
    return mimeType === 'text/plain' || mimeType.startsWith('text/');
  }

  public async extract(
    data: ArrayBuffer,
    _mimeType: string,
    _apiKey?: string,
  ): Promise<ExtractedData> {
    const text = new TextDecoder('utf-8').decode(data);

    // Parse LaTeX formulas (simple regex matching $$...$$ or $...$)
    const formulas: string[] = [];
    const formulaRegex = /\$\$([\s\S]*?)\$\$|\$([^$]+?)\$/g;
    let match: RegExpExecArray | null;
    while ((match = formulaRegex.exec(text)) !== null) {
      formulas.push(match[1] || match[2]);
    }

    // Parse simple markdown/CSV tables
    const tables: Record<string, any>[] = [];
    const lines = text.split('\n');
    let currentTable: string[][] = [];
    for (const line of lines) {
      if (line.includes('|')) {
        const parts = line
          .split('|')
          .map((p) => p.trim())
          .filter(Boolean);
        if (parts.length > 0) {
          currentTable.push(parts);
        }
      } else if (currentTable.length > 0) {
        tables.push({ rows: currentTable });
        currentTable = [];
      }
    }
    if (currentTable.length > 0) {
      tables.push({ rows: currentTable });
    }

    // Est page count (approx 3000 chars per page)
    const pageCount = Math.max(1, Math.ceil(text.length / 3000));

    return {
      text,
      formulas,
      tables,
      images: [],
      pageCount,
    };
  }
}

export class ImageExtractor implements IDocumentExtractor {
  public supports(mimeType: string): boolean {
    return mimeType.startsWith('image/');
  }

  public async extract(
    data: ArrayBuffer,
    mimeType: string,
    apiKey?: string,
  ): Promise<ExtractedData> {
    if (!apiKey) {
      Logger.warn('ImageExtractor: Gemini API key missing, returning OCR stub.');
      return {
        text: 'Scanned image document content placeholder.',
        formulas: [],
        tables: [],
        images: [],
        pageCount: 1,
      };
    }

    try {
      const base64Data = btoa(
        new Uint8Array(data).reduce((dataStr, byte) => dataStr + String.fromCharCode(byte), ''),
      );

      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  inlineData: {
                    mimeType,
                    data: base64Data,
                  },
                },
                {
                  text: 'Extract all readable text, mathematical formulas, and tables from this image. Format mathematical formulas as LaTeX strings. Format tables as JSON array of objects. Respond ONLY in valid JSON matching this schema: {"text": "...", "formulas": ["..."], "tables": [{"headers": ["..."], "rows": [["..."]]}]}',
                },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: 'application/json',
          },
        }),
      });

      if (!response.ok) {
        throw new Error(`Gemini Image Extraction API error: ${response.status}`);
      }

      const json = (await response.json()) as any;
      const responseText = json.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
      const parsed = JSON.parse(responseText);

      return {
        text: parsed.text || '',
        formulas: parsed.formulas || [],
        tables: parsed.tables || [],
        images: [],
        pageCount: 1,
      };
    } catch (err) {
      Logger.error('ImageExtractor: Failed during Gemini OCR extraction', {
        error: (err as Error).message,
      });
      return {
        text: 'Fallback text: Image could not be parsed.',
        formulas: [],
        tables: [],
        images: [],
        pageCount: 1,
      };
    }
  }
}

export class PdfExtractor implements IDocumentExtractor {
  public supports(mimeType: string): boolean {
    return mimeType === 'application/pdf';
  }

  public async extract(
    data: ArrayBuffer,
    mimeType: string,
    apiKey?: string,
  ): Promise<ExtractedData> {
    if (!apiKey) {
      Logger.warn('PdfExtractor: Gemini API key missing, returning PDF stub.');
      return {
        text: 'Extracted PDF document text content placeholder.',
        formulas: [],
        tables: [],
        images: [],
        pageCount: 1,
      };
    }

    try {
      const base64Data = btoa(
        new Uint8Array(data).reduce((dataStr, byte) => dataStr + String.fromCharCode(byte), ''),
      );

      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  inlineData: {
                    mimeType: 'application/pdf',
                    data: base64Data,
                  },
                },
                {
                  text: 'Extract all text, mathematical formulas, and tables from this PDF document. Format mathematical formulas as LaTeX strings. Format tables as JSON array of objects. Respond ONLY in valid JSON matching this schema: {"text": "...", "formulas": ["..."], "tables": [{"headers": ["..."], "rows": [["..."]]}], "pageCount": 0}',
                },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: 'application/json',
          },
        }),
      });

      if (!response.ok) {
        throw new Error(`Gemini PDF Extraction API error: ${response.status}`);
      }

      const json = (await response.json()) as any;
      const responseText = json.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
      const parsed = JSON.parse(responseText);

      return {
        text: parsed.text || '',
        formulas: parsed.formulas || [],
        tables: parsed.tables || [],
        images: [],
        pageCount: parsed.pageCount || 1,
      };
    } catch (err) {
      Logger.error('PdfExtractor: Failed during Gemini PDF extraction', {
        error: (err as Error).message,
      });
      return {
        text: 'Fallback text: PDF could not be parsed.',
        formulas: [],
        tables: [],
        images: [],
        pageCount: 1,
      };
    }
  }
}

export class OfficeDocumentExtractor implements IDocumentExtractor {
  public supports(mimeType: string): boolean {
    return (
      mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      mimeType === 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
    );
  }

  public async extract(
    data: ArrayBuffer,
    mimeType: string,
    apiKey?: string,
  ): Promise<ExtractedData> {
    // For DOCX/PPTX on Edge without direct standard binary zip parsers, we can use Gemini's multimodal
    // capabilities or parse ASCII strings. Calling Gemini over fetch with the file bytes is the most robust way.
    if (!apiKey) {
      Logger.warn('OfficeDocumentExtractor: Gemini API key missing, returning stub.');
      return {
        text: 'Extracted Office Document text content placeholder.',
        formulas: [],
        tables: [],
        images: [],
        pageCount: 1,
      };
    }

    try {
      const base64Data = btoa(
        new Uint8Array(data).reduce((dataStr, byte) => dataStr + String.fromCharCode(byte), ''),
      );

      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  inlineData: {
                    mimeType,
                    data: base64Data,
                  },
                },
                {
                  text: 'Extract all text, mathematical formulas, and tables from this document. Respond ONLY in valid JSON matching this schema: {"text": "...", "formulas": ["..."], "tables": [{"headers": ["..."], "rows": [["..."]]}], "pageCount": 0}',
                },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: 'application/json',
          },
        }),
      });

      if (!response.ok) {
        throw new Error(`Gemini Office Extraction API error: ${response.status}`);
      }

      const json = (await response.json()) as any;
      const responseText = json.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
      const parsed = JSON.parse(responseText);

      return {
        text: parsed.text || '',
        formulas: parsed.formulas || [],
        tables: parsed.tables || [],
        images: [],
        pageCount: parsed.pageCount || 1,
      };
    } catch (err) {
      Logger.error('OfficeDocumentExtractor: Failed during Gemini extraction', {
        error: (err as Error).message,
      });
      return {
        text: 'Fallback text: Document could not be parsed.',
        formulas: [],
        tables: [],
        images: [],
        pageCount: 1,
      };
    }
  }
}

export class DocumentExtractionService {
  private readonly extractors: IDocumentExtractor[] = [
    new TxtExtractor(),
    new ImageExtractor(),
    new PdfExtractor(),
    new OfficeDocumentExtractor(),
  ];

  public async extract(
    data: ArrayBuffer,
    mimeType: string,
    apiKey?: string,
  ): Promise<ExtractedData> {
    const extractor = this.extractors.find((e) => e.supports(mimeType));
    if (!extractor) {
      throw new Error(`Unsupported file type for document extraction: ${mimeType}`);
    }
    return await extractor.extract(data, mimeType, apiKey);
  }
}

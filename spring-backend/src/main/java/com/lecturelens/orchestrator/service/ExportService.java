package com.lecturelens.orchestrator.service;

import com.openhtmltopdf.pdfboxout.PdfRendererBuilder;
import com.vladsch.flexmark.ext.tables.TablesExtension;
import com.vladsch.flexmark.html.HtmlRenderer;
import com.vladsch.flexmark.parser.Parser;
import com.vladsch.flexmark.util.data.MutableDataSet;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.List;

@Service
public class ExportService {

    public byte[] toMarkdownBytes(String markdown) {
        return markdown.getBytes(StandardCharsets.UTF_8);
    }

    public byte[] toPdfBytes(String markdown) {
        try {
            MutableDataSet options = new MutableDataSet();
            options.set(Parser.EXTENSIONS, List.of(TablesExtension.create()));

            Parser parser = Parser.builder(options).build();
            HtmlRenderer renderer = HtmlRenderer.builder(options).build();

            String htmlBody = renderer.render(parser.parse(markdown));

            String htmlDocument = "<!DOCTYPE html>\n"
                    + "<html>\n"
                    + "<head>\n"
                    + "  <meta charset=\"UTF-8\"/>\n"
                    + "  <style>\n"
                    + "    body {\n"
                    + "      font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;\n"
                    + "      font-size: 12pt;\n"
                    + "      line-height: 1.6;\n"
                    + "      margin: 40px;\n"
                    + "      color: #333;\n"
                    + "    }\n"
                    + "    h1 { font-size: 22pt; margin-bottom: 12px; }\n"
                    + "    h2 { font-size: 18pt; margin-bottom: 10px; }\n"
                    + "    h3 { font-size: 14pt; margin-bottom: 8px; }\n"
                    + "    p { margin-bottom: 10px; }\n"
                    + "    table { border-collapse: collapse; width: 100%; margin-bottom: 16px; }\n"
                    + "    th, td { border: 1px solid #ccc; padding: 8px; text-align: left; }\n"
                    + "    th { background-color: #f5f5f5; font-weight: bold; }\n"
                    + "    code { font-family: 'Courier New', monospace; background: #f4f4f4; padding: 2px 4px; }\n"
                    + "    pre { background: #f4f4f4; padding: 12px; overflow-x: auto; }\n"
                    + "    blockquote { border-left: 4px solid #ddd; margin: 0; padding: 8px 16px; color: #666; }\n"
                    + "  </style>\n"
                    + "</head>\n"
                    + "<body>\n"
                    + htmlBody + "\n"
                    + "</body>\n"
                    + "</html>";

            ByteArrayOutputStream baos = new ByteArrayOutputStream();

            new PdfRendererBuilder()
                    .useFastMode()
                    .withHtmlContent(htmlDocument, null)
                    .toStream(baos)
                    .run();

            return baos.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("Failed to convert markdown to PDF", e);
        }
    }
}

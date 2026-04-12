package com.healthcare.dossier.controller;

import com.healthcare.dossier.dto.DocumentDTO;
import com.healthcare.dossier.entity.Document;
import com.healthcare.dossier.service.DocumentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/dossier/{patientId}/documents")
@RequiredArgsConstructor
public class DocumentController {

    private final DocumentService service;

    @GetMapping
    public ResponseEntity<List<DocumentDTO>> getAll(@PathVariable Long patientId) {
        return ResponseEntity.ok(service.getByPatient(patientId));
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<DocumentDTO> upload(
            @PathVariable Long patientId,
            @RequestParam("file")       MultipartFile file,
            @RequestParam("nom")        String nom,
            @RequestParam("type")       Document.DocumentType type,
            @RequestParam(value = "doctorId",   required = false) Long doctorId,
            @RequestParam(value = "medecinNom", required = false) String medecinNom
    ) throws IOException {
        return ResponseEntity.ok(service.upload(patientId, doctorId, medecinNom, nom, type, file));
    }

    @GetMapping("/{id}/download")
    public ResponseEntity<byte[]> download(@PathVariable Long patientId,
                                            @PathVariable String id) {
        byte[] bytes = service.download(id);
        return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"document-" + id + "\"")
            .contentType(MediaType.APPLICATION_OCTET_STREAM)
            .body(bytes);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long patientId,
                                        @PathVariable String id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}

package com.lecturelens.orchestrator.domain;

import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;
import tools.jackson.core.JacksonException;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

import java.util.List;

@Converter(autoApply = false)
public class CitationListConverter implements AttributeConverter<List<Citation>, String> {

    private static final JsonMapper MAPPER = JsonMapper.builder().findAndAddModules().build();

    @Override
    public String convertToDatabaseColumn(List<Citation> attribute) {
        if (attribute == null) {
            return "[]";
        }
        try {
            return MAPPER.writeValueAsString(attribute);
        } catch (JacksonException e) {
            throw new IllegalArgumentException("Failed to serialize citations to JSON", e);
        }
    }

    @Override
    public List<Citation> convertToEntityAttribute(String dbData) {
        if (dbData == null || dbData.isBlank()) {
            return List.of();
        }
        try {
            return MAPPER.readValue(dbData, new TypeReference<List<Citation>>() {});
        } catch (JacksonException e) {
            throw new IllegalArgumentException("Failed to deserialize citations from JSON", e);
        }
    }
}

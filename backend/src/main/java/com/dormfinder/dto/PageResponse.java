package com.dormfinder.dto;

import java.util.ArrayList;
import java.util.List;

public class PageResponse<T> {

    private List<T> content;
    private int page;
    private int size;
    private long totalElements;
    private int totalPages;

    public PageResponse(List<T> content, int page, int size, long totalElements, int totalPages) {
        this.content = content;
        this.page = page;
        this.size = size;
        this.totalElements = totalElements;
        this.totalPages = totalPages;
    }

    public static <T> PageResponse<T> fromList(List<T> items, int page, int size) {
        int totalPages = (items.size() + size - 1) / size;
        int start = page * size;
        List<T> content = new ArrayList<>();
        if (start < items.size()) {
            int end = Math.min(start + size, items.size());
            content = new ArrayList<>(items.subList(start, end));
        }
        return new PageResponse<>(content, page, size, items.size(), totalPages);
    }

    public static void checkPageValues(int page, int size) {
        if (page < 0) {
            throw new IllegalArgumentException("Page number cannot be negative.");
        }
        if (size < 1 || size > 50) {
            throw new IllegalArgumentException("Page size must be between 1 and 50.");
        }
    }

    public List<T> getContent() { return content; }
    public int getPage() { return page; }
    public int getSize() { return size; }
    public long getTotalElements() { return totalElements; }
    public int getTotalPages() { return totalPages; }
}

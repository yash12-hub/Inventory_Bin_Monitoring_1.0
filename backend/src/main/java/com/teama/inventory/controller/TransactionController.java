package com.teama.inventory.controller;

import com.teama.inventory.dto.TransactionResponseDto;
import com.teama.inventory.model.TransactionType;
import com.teama.inventory.service.TransactionService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/transactions")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionService transactionService;

    @GetMapping
    public List<TransactionResponseDto> recentTransactions(
        @RequestParam(required = false) TransactionType type,
        @RequestParam(required = false) Integer limit
    ) {
        return transactionService.recentTransactions(type, limit);
    }
}

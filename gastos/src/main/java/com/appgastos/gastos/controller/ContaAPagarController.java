package com.appgastos.gastos.controller;

import com.appgastos.gastos.dto.ContaAPagarRequest;
import com.appgastos.gastos.model.ContaAPagar;
import com.appgastos.gastos.service.ContaAPagarService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/contas")
public class ContaAPagarController {

    private final ContaAPagarService contaService;

    public ContaAPagarController(ContaAPagarService contaService) {
        this.contaService = contaService;
    }

    @PostMapping
    public ContaAPagar criar(Authentication authentication, @Valid @RequestBody ContaAPagarRequest request) {
        return contaService.criar(authentication.getName(), request);
    }

    @GetMapping
    public List<ContaAPagar> listar(Authentication authentication) {
        return contaService.listar(authentication.getName());
    }

    @GetMapping("/{id}")
    public ContaAPagar buscar(Authentication authentication, @PathVariable Long id) {
        return contaService.buscar(authentication.getName(), id);
    }

    @PutMapping("/{id}")
    public ContaAPagar atualizar(Authentication authentication,
                                 @PathVariable Long id,
                                 @Valid @RequestBody ContaAPagarRequest request) {
        return contaService.atualizar(authentication.getName(), id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(Authentication authentication, @PathVariable Long id) {
        contaService.excluir(authentication.getName(), id);
    }
}
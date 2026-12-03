package com.appgastos.gastos.controller;

import com.appgastos.gastos.dto.TransacaoRequest;
import com.appgastos.gastos.model.Transacao;
import com.appgastos.gastos.service.TransacaoService;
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
@RequestMapping("/transacoes")
public class TransacaoController {

    private final TransacaoService transacaoService;

    public TransacaoController(TransacaoService transacaoService) {
        this.transacaoService = transacaoService;
    }

    @PostMapping
    public Transacao criar(Authentication authentication, @Valid @RequestBody TransacaoRequest request) {
        return transacaoService.criar(authentication.getName(), request);
    }

    @GetMapping
    public List<Transacao> listar(Authentication authentication) {
        return transacaoService.listar(authentication.getName());
    }

    @GetMapping("/{id}")
    public Transacao buscar(Authentication authentication, @PathVariable Long id) {
        return transacaoService.buscar(authentication.getName(), id);
    }

    @PutMapping("/{id}")
    public Transacao atualizar(Authentication authentication,
                               @PathVariable Long id,
                               @Valid @RequestBody TransacaoRequest request) {
        return transacaoService.atualizar(authentication.getName(), id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(Authentication authentication, @PathVariable Long id) {
        transacaoService.excluir(authentication.getName(), id);
    }
}
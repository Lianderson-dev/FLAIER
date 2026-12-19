package com.appgastos.gastos.service;

import com.appgastos.gastos.dto.ContaAPagarRequest;
import com.appgastos.gastos.model.ContaAPagar;
import com.appgastos.gastos.model.Usuario;
import com.appgastos.gastos.repository.ContaAPagarRepository;
import com.appgastos.gastos.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ContaAPagarService {

    private final ContaAPagarRepository contaRepository;
    private final UsuarioRepository usuarioRepository;

    public ContaAPagarService(ContaAPagarRepository contaRepository,
                              UsuarioRepository usuarioRepository) {
        this.contaRepository = contaRepository;
        this.usuarioRepository = usuarioRepository;
    }

    public ContaAPagar criar(String email, ContaAPagarRequest request) {
        ContaAPagar conta = new ContaAPagar();
        conta.setUsuario(buscarUsuario(email));
        preencher(conta, request);
        return contaRepository.save(conta);
    }

    public List<ContaAPagar> listar(String email) {
        Usuario usuario = buscarUsuario(email);
        return contaRepository.findByUsuarioIdOrderByDataVencimentoAsc(usuario.getId());
    }

    public ContaAPagar buscar(String email, Long id) {
        Usuario usuario = buscarUsuario(email);
        return contaRepository.findByIdAndUsuarioId(id, usuario.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Conta não encontrada"));
    }

    public ContaAPagar atualizar(String email, Long id, ContaAPagarRequest request) {
        ContaAPagar conta = buscar(email, id);
        preencher(conta, request);
        return contaRepository.save(conta);
    }

    public void excluir(String email, Long id) {
        ContaAPagar conta = buscar(email, id);
        contaRepository.delete(conta);
    }

    private Usuario buscarUsuario(String email) {
        return usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuário não encontrado"));
    }

    private void preencher(ContaAPagar conta, ContaAPagarRequest request) {
        conta.setTitulo(request.titulo());
        conta.setValor(request.valor());
        conta.setDataVencimento(request.dataVencimento());
        conta.setPago(request.pago());
    }
}
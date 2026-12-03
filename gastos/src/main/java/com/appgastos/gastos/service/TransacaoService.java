package com.appgastos.gastos.service;

import com.appgastos.gastos.dto.TransacaoRequest;
import com.appgastos.gastos.model.Categoria;
import com.appgastos.gastos.model.Transacao;
import com.appgastos.gastos.model.Usuario;
import com.appgastos.gastos.repository.CategoriaRepository;
import com.appgastos.gastos.repository.TransacaoRepository;
import com.appgastos.gastos.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class TransacaoService {

    private final TransacaoRepository transacaoRepository;
    private final UsuarioRepository usuarioRepository;
    private final CategoriaRepository categoriaRepository;

    public TransacaoService(TransacaoRepository transacaoRepository,
                            UsuarioRepository usuarioRepository,
                            CategoriaRepository categoriaRepository) {
        this.transacaoRepository = transacaoRepository;
        this.usuarioRepository = usuarioRepository;
        this.categoriaRepository = categoriaRepository;
    }

    public Transacao criar(String email, TransacaoRequest request) {
        Transacao transacao = new Transacao();
        transacao.setUsuario(buscarUsuario(email));
        preencher(transacao, request);
        return transacaoRepository.save(transacao);
    }

    public List<Transacao> listar(String email) {
        Usuario usuario = buscarUsuario(email);
        return transacaoRepository.findByUsuarioIdOrderByDataTransacaoDesc(usuario.getId());
    }

    public Transacao buscar(String email, Long id) {
        Usuario usuario = buscarUsuario(email);
        return transacaoRepository.findByIdAndUsuarioId(id, usuario.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Transação não encontrada"));
    }

    public Transacao atualizar(String email, Long id, TransacaoRequest request) {
        Transacao transacao = buscar(email, id);
        preencher(transacao, request);
        return transacaoRepository.save(transacao);
    }

    public void excluir(String email, Long id) {
        Transacao transacao = buscar(email, id);
        transacaoRepository.delete(transacao);
    }

    private Usuario buscarUsuario(String email) {
        return usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuário não encontrado"));
    }

    private void preencher(Transacao transacao, TransacaoRequest request) {
        transacao.setTitulo(request.titulo());
        transacao.setDescricao(request.descricao());
        transacao.setValor(request.valor());
        transacao.setDataTransacao(request.data());
        transacao.setTipo(request.tipo());

        if (request.categoriaId() != null) {
            Categoria categoria = categoriaRepository.findById(request.categoriaId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Categoria não encontrada"));
            transacao.setCategoria(categoria);
        } else {
            transacao.setCategoria(null);
        }
    }
}
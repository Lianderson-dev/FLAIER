package com.appgastos.gastos.repository;

import com.appgastos.gastos.model.ContaAPagar;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ContaAPagarRepository extends JpaRepository<ContaAPagar, Long> {

    List<ContaAPagar> findByUsuarioIdOrderByDataVencimentoAsc(Long usuarioId);

    Optional<ContaAPagar> findByIdAndUsuarioId(Long id, Long usuarioId);
}
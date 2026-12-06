package com.khataflow.repository;

import com.khataflow.model.*;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserAccountRepository extends JpaRepository<UserAccount, Long> {
    Optional<UserAccount> findByUid(String uid);
}

public interface TransactionRepository extends JpaRepository<LedgerTransaction, Long> {
    List<LedgerTransaction> findByUserIdOrderByDateDescIdDesc(Long userId);
    Optional<LedgerTransaction> findByIdAndUserId(Long id, Long userId);
}

public interface SipPlanRepository extends JpaRepository<SipPlanEntity, Long> {
    List<SipPlanEntity> findByUserIdOrderByIdDesc(Long userId);
    Optional<SipPlanEntity> findByIdAndUserId(Long id, Long userId);
}

public interface LoanAccountRepository extends JpaRepository<LoanAccountEntity, Long> {
    List<LoanAccountEntity> findByUserIdOrderByIdDesc(Long userId);
    Optional<LoanAccountEntity> findByIdAndUserId(Long id, Long userId);
}

public interface RenewalItemRepository extends JpaRepository<RenewalItemEntity, Long> {
    List<RenewalItemEntity> findByUserIdOrderByIdDesc(Long userId);
    Optional<RenewalItemEntity> findByIdAndUserId(Long id, Long userId);
}

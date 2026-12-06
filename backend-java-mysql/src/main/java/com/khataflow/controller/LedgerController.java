package com.khataflow.controller;

import com.khataflow.model.*;
import com.khataflow.repository.*;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
public class LedgerController {
    private final UserAccountRepository users;
    private final TransactionRepository transactions;
    private final SipPlanRepository sips;
    private final LoanAccountRepository loans;
    private final RenewalItemRepository renewals;

    public LedgerController(
        UserAccountRepository users,
        TransactionRepository transactions,
        SipPlanRepository sips,
        LoanAccountRepository loans,
        RenewalItemRepository renewals
    ) {
        this.users = users;
        this.transactions = transactions;
        this.sips = sips;
        this.loans = loans;
        this.renewals = renewals;
    }

    private UserAccount resolveUser(Jwt jwt) {
        String uid = jwt.getSubject();
        return users.findByUid(uid).orElseGet(() -> {
            UserAccount created = new UserAccount();
            created.setUid(uid);
            created.setEmail(jwt.getClaimAsString("email"));
            created.setName(jwt.getClaimAsString("name"));
            return users.save(created);
        });
    }

    @GetMapping("/ledger")
    public Map<String, Object> getLedger(@AuthenticationPrincipal Jwt jwt) {
        UserAccount user = resolveUser(jwt);
        return Map.of(
            "user", user,
            "transactions", transactions.findByUserIdOrderByDateDescIdDesc(user.getId()),
            "sips", sips.findByUserIdOrderByIdDesc(user.getId()),
            "loans", loans.findByUserIdOrderByIdDesc(user.getId()),
            "renewals", renewals.findByUserIdOrderByIdDesc(user.getId())
        );
    }

    @PostMapping("/transactions")
    public ResponseEntity<LedgerTransaction> createTransaction(
        @AuthenticationPrincipal Jwt jwt,
        @RequestBody LedgerTransaction body
    ) {
        UserAccount user = resolveUser(jwt);
        body.setUserId(user.getId());
        return ResponseEntity.status(HttpStatus.CREATED).body(transactions.save(body));
    }

    @DeleteMapping("/transactions/{id}")
    public ResponseEntity<Map<String, Boolean>> deleteTransaction(
        @AuthenticationPrincipal Jwt jwt,
        @PathVariable Long id
    ) {
        UserAccount user = resolveUser(jwt);
        LedgerTransaction tx = transactions.findByIdAndUserId(id, user.getId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        transactions.delete(tx);
        return ResponseEntity.ok(Map.of("deleted", true));
    }

    @PostMapping("/sips/{id}/installment")
    @Transactional
    public Map<String, Object> recordSipInstallment(
        @AuthenticationPrincipal Jwt jwt,
        @PathVariable Long id
    ) {
        UserAccount user = resolveUser(jwt);
        SipPlanEntity sip = sips.findByIdAndUserId(id, user.getId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));

        sip.setInvestedTotal(sip.getInvestedTotal().add(sip.getMonthlyAmount()));
        BigDecimal appreciation = sip.getMonthlyAmount().multiply(BigDecimal.valueOf(1.012));
        sip.setCurrentValue(sip.getCurrentValue().add(appreciation).setScale(2, RoundingMode.HALF_UP));
        sips.save(sip);

        LedgerTransaction tx = new LedgerTransaction();
        tx.setUserId(user.getId());
        tx.setDate(LocalDate.now());
        tx.setTitle(sip.getFundName() + " SIP");
        tx.setMerchant(sip.getAmc());
        tx.setCategory("EMI & SIP");
        tx.setType("expense");
        tx.setPaymentMode("Bank");
        tx.setAmount(sip.getMonthlyAmount());
        tx.setNote("Folio " + sip.getFolio());

        return Map.of("sip", sip, "transaction", transactions.save(tx));
    }

    @PostMapping("/loans/{id}/pay")
    @Transactional
    public Map<String, Object> payLoanEmi(
        @AuthenticationPrincipal Jwt jwt,
        @PathVariable Long id,
        @RequestBody(required = false) Map<String, BigDecimal> body
    ) {
        UserAccount user = resolveUser(jwt);
        LoanAccountEntity loan = loans.findByIdAndUserId(id, user.getId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));

        BigDecimal extra = body != null && body.get("extraPrepay") != null
            ? body.get("extraPrepay").max(BigDecimal.ZERO)
            : BigDecimal.ZERO;

        BigDecimal remaining = loan.getPrincipalTotal().subtract(loan.getPrincipalPaid()).max(BigDecimal.ZERO);
        BigDecimal monthlyInterest = remaining
            .multiply(BigDecimal.valueOf(loan.getInterestRate() / 100.0 / 12.0));
        BigDecimal principalPart = loan.getEmiAmount().subtract(monthlyInterest).max(BigDecimal.ZERO).add(extra);
        BigDecimal nextPaid = loan.getPrincipalPaid().add(principalPart).min(loan.getPrincipalTotal());

        loan.setPrincipalPaid(nextPaid.setScale(2, RoundingMode.HALF_UP));
        loan.setMonthsPaid(Math.min(loan.getTenureMonths(), loan.getMonthsPaid() + 1));
        if (nextPaid.compareTo(loan.getPrincipalTotal()) >= 0) {
            loan.setStatus("Closed");
        }
        loans.save(loan);

        LedgerTransaction tx = new LedgerTransaction();
        tx.setUserId(user.getId());
        tx.setDate(LocalDate.now());
        tx.setTitle(loan.getLender() + " " + loan.getLoanType() + " EMI");
        tx.setMerchant(loan.getLender());
        tx.setCategory("EMI & SIP");
        tx.setType("expense");
        tx.setPaymentMode("Bank");
        tx.setAmount(loan.getEmiAmount().add(extra));

        return Map.of("loan", loan, "transaction", transactions.save(tx));
    }

    @PostMapping("/renewals/{id}/renew")
    @Transactional
    public Map<String, Object> markRenewed(
        @AuthenticationPrincipal Jwt jwt,
        @PathVariable Long id
    ) {
        UserAccount user = resolveUser(jwt);
        RenewalItemEntity renewal = renewals.findByIdAndUserId(id, user.getId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));

        LocalDate next = switch (renewal.getCycle()) {
            case "Monthly" -> renewal.getNextDueDate().plusMonths(1);
            case "Quarterly" -> renewal.getNextDueDate().plusMonths(3);
            default -> renewal.getNextDueDate().plusYears(1);
        };
        renewal.setNextDueDate(next);
        renewal.setStatus("Active");
        renewals.save(renewal);

        LedgerTransaction tx = new LedgerTransaction();
        tx.setUserId(user.getId());
        tx.setDate(LocalDate.now());
        tx.setTitle(renewal.getService() + " Renewal");
        tx.setMerchant(renewal.getProvider());
        tx.setCategory("Utilities");
        tx.setType("expense");
        tx.setPaymentMode(renewal.isAutoPay() ? "Card" : "UPI");
        tx.setAmount(renewal.getAmount());

        return Map.of("renewal", renewal, "transaction", transactions.save(tx));
    }
}

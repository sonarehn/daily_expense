package com.khataflow.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "users")
public class UserAccount {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 128)
    private String uid;

    @Column(nullable = false)
    private String email;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private boolean seeded = false;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public Long getId() { return id; }
    public String getUid() { return uid; }
    public void setUid(String uid) { this.uid = uid; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public boolean isSeeded() { return seeded; }
    public void setSeeded(boolean seeded) { this.seeded = seeded; }
}

@Entity
@Table(name = "transactions")
public class LedgerTransaction {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "tx_date", nullable = false)
    private LocalDate date;

    @Column(nullable = false, length = 140)
    private String title;

    @Column(nullable = false, length = 100)
    private String merchant;

    @Column(nullable = false, length = 40)
    private String category;

    @Column(name = "tx_type", nullable = false, length = 20)
    private String type;

    @Column(name = "payment_mode", nullable = false, length = 20)
    private String paymentMode;

    @Column(nullable = false, precision = 14, scale = 2)
    private BigDecimal amount;

    @Column(length = 240)
    private String note;

    public Long getId() { return id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public LocalDate getDate() { return date; }
    public void setDate(LocalDate date) { this.date = date; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getMerchant() { return merchant; }
    public void setMerchant(String merchant) { this.merchant = merchant; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public String getPaymentMode() { return paymentMode; }
    public void setPaymentMode(String paymentMode) { this.paymentMode = paymentMode; }
    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }
    public String getNote() { return note; }
    public void setNote(String note) { this.note = note; }
}

@Entity
@Table(name = "sips")
public class SipPlanEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "fund_name", nullable = false, length = 140)
    private String fundName;

    @Column(nullable = false, length = 80)
    private String amc;

    @Column(nullable = false, length = 40)
    private String category;

    @Column(name = "monthly_amount", nullable = false, precision = 14, scale = 2)
    private BigDecimal monthlyAmount;

    @Column(name = "invested_total", nullable = false, precision = 14, scale = 2)
    private BigDecimal investedTotal;

    @Column(name = "current_value", nullable = false, precision = 14, scale = 2)
    private BigDecimal currentValue;

    @Column(nullable = false)
    private double xirr;

    @Column(name = "debit_day", nullable = false)
    private int debitDay;

    @Column(nullable = false, length = 20)
    private String status;

    @Column(nullable = false, length = 40)
    private String folio;

    public Long getId() { return id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getFundName() { return fundName; }
    public void setFundName(String fundName) { this.fundName = fundName; }
    public String getAmc() { return amc; }
    public void setAmc(String amc) { this.amc = amc; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public BigDecimal getMonthlyAmount() { return monthlyAmount; }
    public void setMonthlyAmount(BigDecimal monthlyAmount) { this.monthlyAmount = monthlyAmount; }
    public BigDecimal getInvestedTotal() { return investedTotal; }
    public void setInvestedTotal(BigDecimal investedTotal) { this.investedTotal = investedTotal; }
    public BigDecimal getCurrentValue() { return currentValue; }
    public void setCurrentValue(BigDecimal currentValue) { this.currentValue = currentValue; }
    public double getXirr() { return xirr; }
    public void setXirr(double xirr) { this.xirr = xirr; }
    public int getDebitDay() { return debitDay; }
    public void setDebitDay(int debitDay) { this.debitDay = debitDay; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getFolio() { return folio; }
    public void setFolio(String folio) { this.folio = folio; }
}

@Entity
@Table(name = "loans")
public class LoanAccountEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(nullable = false, length = 100)
    private String lender;

    @Column(name = "loan_type", nullable = false, length = 40)
    private String loanType;

    @Column(name = "principal_total", nullable = false, precision = 14, scale = 2)
    private BigDecimal principalTotal;

    @Column(name = "principal_paid", nullable = false, precision = 14, scale = 2)
    private BigDecimal principalPaid;

    @Column(name = "interest_rate", nullable = false)
    private double interestRate;

    @Column(name = "emi_amount", nullable = false, precision = 14, scale = 2)
    private BigDecimal emiAmount;

    @Column(name = "due_day", nullable = false)
    private int dueDay;

    @Column(name = "tenure_months", nullable = false)
    private int tenureMonths;

    @Column(name = "months_paid", nullable = false)
    private int monthsPaid;

    @Column(nullable = false, length = 20)
    private String status;

    public Long getId() { return id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getLender() { return lender; }
    public void setLender(String lender) { this.lender = lender; }
    public String getLoanType() { return loanType; }
    public void setLoanType(String loanType) { this.loanType = loanType; }
    public BigDecimal getPrincipalTotal() { return principalTotal; }
    public void setPrincipalTotal(BigDecimal principalTotal) { this.principalTotal = principalTotal; }
    public BigDecimal getPrincipalPaid() { return principalPaid; }
    public void setPrincipalPaid(BigDecimal principalPaid) { this.principalPaid = principalPaid; }
    public double getInterestRate() { return interestRate; }
    public void setInterestRate(double interestRate) { this.interestRate = interestRate; }
    public BigDecimal getEmiAmount() { return emiAmount; }
    public void setEmiAmount(BigDecimal emiAmount) { this.emiAmount = emiAmount; }
    public int getDueDay() { return dueDay; }
    public void setDueDay(int dueDay) { this.dueDay = dueDay; }
    public int getTenureMonths() { return tenureMonths; }
    public void setTenureMonths(int tenureMonths) { this.tenureMonths = tenureMonths; }
    public int getMonthsPaid() { return monthsPaid; }
    public void setMonthsPaid(int monthsPaid) { this.monthsPaid = monthsPaid; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}

@Entity
@Table(name = "renewals")
public class RenewalItemEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(nullable = false, length = 120)
    private String service;

    @Column(nullable = false, length = 80)
    private String provider;

    @Column(nullable = false, length = 40)
    private String category;

    @Column(nullable = false, precision = 14, scale = 2)
    private BigDecimal amount;

    @Column(nullable = false, length = 20)
    private String cycle;

    @Column(name = "next_due_date", nullable = false)
    private LocalDate nextDueDate;

    @Column(name = "auto_pay", nullable = false)
    private boolean autoPay;

    @Column(nullable = false, length = 20)
    private String status;

    public Long getId() { return id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getService() { return service; }
    public void setService(String service) { this.service = service; }
    public String getProvider() { return provider; }
    public void setProvider(String provider) { this.provider = provider; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }
    public String getCycle() { return cycle; }
    public void setCycle(String cycle) { this.cycle = cycle; }
    public LocalDate getNextDueDate() { return nextDueDate; }
    public void setNextDueDate(LocalDate nextDueDate) { this.nextDueDate = nextDueDate; }
    public boolean isAutoPay() { return autoPay; }
    public void setAutoPay(boolean autoPay) { this.autoPay = autoPay; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}

package com.app.backend.repository;

import com.app.backend.model.Appointment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import jakarta.persistence.LockModeType;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    List<Appointment> findByDateOrderByTimeAsc(LocalDate date);

    List<Appointment> findByUserIdOrderByDateDescTimeAsc(Long userId);

    List<Appointment> findByDateAndUserIdOrderByTimeAsc(LocalDate date, Long userId);

    @Query("SELECT COUNT(a) FROM Appointment a WHERE a.date = :date AND a.time = :time AND a.status IN ('pending', 'completed')")
    long countByDateAndTimeAndStatusIn(@Param("date") LocalDate date, @Param("time") String time);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT a FROM Appointment a WHERE a.date = :date AND a.time = :time AND a.status IN ('pending', 'completed')")
    List<Appointment> findByDateAndTimeWithLock(@Param("date") LocalDate date, @Param("time") String time);

    @Query("SELECT a FROM Appointment a JOIN FETCH a.user ORDER BY a.date DESC, a.time ASC")
    List<Appointment> findAllWithUser();

    Optional<Appointment> findByIdAndUserId(Long id, Long userId);
}


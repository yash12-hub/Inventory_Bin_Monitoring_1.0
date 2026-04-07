package com.teama.inventory.aop;

import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.stereotype.Component;

@Aspect
@Component
@Slf4j
public class LoggingAspect {

    @Around("execution(* com.teama.inventory.service..*(..)) || execution(* com.teama.inventory.controller..*(..)) || execution(* com.teama.inventory.dao..*(..)) || execution(* com.teama.inventory.repository..*(..))")
    public Object logExecution(ProceedingJoinPoint joinPoint) throws Throwable {
        long startTime = System.currentTimeMillis();
        String signature = joinPoint.getSignature().toShortString();
        try {
            Object result = joinPoint.proceed();
            log.info("{} completed in {} ms", signature, System.currentTimeMillis() - startTime);
            return result;
        } catch (Throwable throwable) {
            log.error("{} failed after {} ms: {}", signature, System.currentTimeMillis() - startTime, throwable.getMessage());
            throw throwable;
        }
    }
}

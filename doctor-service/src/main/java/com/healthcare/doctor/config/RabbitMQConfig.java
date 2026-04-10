package com.healthcare.doctor.config;
import org.springframework.amqp.core.*;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
@Configuration
public class RabbitMQConfig {
    public static final String PATIENT_EXCHANGE    = "patient.exchange";
    public static final String PATIENT_QUEUE       = "patient.created.queue";
    public static final String PATIENT_ROUTING_KEY = "patient.created";
    @Bean public TopicExchange patientExchange() { return new TopicExchange(PATIENT_EXCHANGE); }
    @Bean public Queue patientCreatedQueue() { return QueueBuilder.durable(PATIENT_QUEUE).build(); }
    @Bean public Binding patientCreatedBinding(Queue patientCreatedQueue, TopicExchange patientExchange) {
        return BindingBuilder.bind(patientCreatedQueue).to(patientExchange).with(PATIENT_ROUTING_KEY);
    }
    @Bean public Jackson2JsonMessageConverter messageConverter() { return new Jackson2JsonMessageConverter(); }
    @Bean public RabbitTemplate rabbitTemplate(ConnectionFactory cf) {
        RabbitTemplate t = new RabbitTemplate(cf); t.setMessageConverter(messageConverter()); return t;
    }
}

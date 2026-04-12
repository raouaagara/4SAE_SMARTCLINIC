package tn.esprit.emergency.RabbitMQ;

import org.springframework.amqp.core.*;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMQConfig {

    public static final String EXCHANGE_NAME      = "urgence-exchange";

    public static final String QUEUE_NEW          = "urgence.new";
    public static final String QUEUE_CRITICAL     = "urgence.critical";
    public static final String QUEUE_STATUS       = "urgence.status";
    public static final String QUEUE_SLA_ALERT    = "urgence.sla.alert";

    public static final String KEY_NEW            = "urgence.new";
    public static final String KEY_CRITICAL       = "urgence.critical";
    public static final String KEY_STATUS         = "urgence.status";
    public static final String KEY_SLA_ALERT      = "urgence.sla.alert";

    @Bean
    public TopicExchange urgenceExchange() {
        return new TopicExchange(EXCHANGE_NAME);
    }

    @Bean public Queue queueNew()      { return new Queue(QUEUE_NEW,       true); }
    @Bean public Queue queueCritical() { return new Queue(QUEUE_CRITICAL,  true); }
    @Bean public Queue queueStatus()   { return new Queue(QUEUE_STATUS,    true); }
    @Bean public Queue queueSlaAlert() { return new Queue(QUEUE_SLA_ALERT, true); }

    @Bean public Binding bindingNew(TopicExchange urgenceExchange)      { return BindingBuilder.bind(queueNew()).to(urgenceExchange).with(KEY_NEW); }
    @Bean public Binding bindingCritical(TopicExchange urgenceExchange) { return BindingBuilder.bind(queueCritical()).to(urgenceExchange).with(KEY_CRITICAL); }
    @Bean public Binding bindingStatus(TopicExchange urgenceExchange)   { return BindingBuilder.bind(queueStatus()).to(urgenceExchange).with(KEY_STATUS); }
    @Bean public Binding bindingSla(TopicExchange urgenceExchange)      { return BindingBuilder.bind(queueSlaAlert()).to(urgenceExchange).with(KEY_SLA_ALERT); }

    @Bean
    public Jackson2JsonMessageConverter messageConverter() {
        return new Jackson2JsonMessageConverter();
    }

    @Bean
    public RabbitTemplate rabbitTemplate(ConnectionFactory connectionFactory) {
        RabbitTemplate template = new RabbitTemplate(connectionFactory);
        template.setMessageConverter(messageConverter());
        return template;
    }
}

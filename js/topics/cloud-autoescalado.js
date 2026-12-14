// Cloud Computing · autoescalado de microservicios.
// Autor principal, año, título y medio aproximados de papers reales; citas aproximadas. Los textos de las secciones,
// las respuestas de la IA, las conexiones y los conteos son SIMULADOS. La tesis (KScale) es un ejemplo ficticio.
const OFF = (t) => ['x', t];
const CLOUD = { taskEn: 'cloud autoscaling', taskEs: 'el autoescalado en la nube' };
const EDGE = { taskEn: 'edge computing', taskEs: 'la computación en el borde' };
const REV = { dataset: '—', verbEn: 'reviews', verbEs: 'revisa' };

export default {
  id: 'cloud-autoescalado',
  area: 'Cloud Computing',
  name: 'Autoescalado de microservicios',
  question: '¿Qué estrategias de autoescalado reducen el costo sin incumplir los SLO de los microservicios?',
  defaults: { taskEn: 'microservice autoscaling', taskEs: 'el autoescalado de microservicios', metric: 'violaciones de SLO', metricEn: 'SLO violations' },
  text: {
    introEn: 'Microservice autoscaling aims to add or remove resources as demand changes, keeping latency within the service-level objectives (SLOs) at the lowest cost.',
    introEs: 'El autoescalado de microservicios busca añadir o quitar recursos según cambia la demanda, manteniendo la latencia dentro de los objetivos de nivel de servicio (SLO) al menor costo.',
    bgEn: 'Approaches range from threshold rules to workload forecasting, queueing models and reinforcement learning.',
    bgEs: 'Los enfoques van desde reglas por umbral hasta el pronóstico de la carga, los modelos de colas y el aprendizaje por refuerzo.',
    ioEn: 'Inputs are resource metrics, traces and request rates; outputs are replica counts or CPU and memory allocations.',
    ioEs: 'La entrada son métricas de recursos, trazas y tasas de peticiones; la salida, el número de réplicas o la asignación de CPU y memoria.',
    tableEn: 'A table compares SLO violations and resource cost with the Kubernetes autoscaler and other baselines.',
    tableEs: 'Una tabla compara las violaciones de SLO y el costo de recursos con el autoescalador de Kubernetes y otras líneas base.'
  },
  q: {
    resp: 'Responde Sí si propone, evalúa o compara estrategias de autoescalado (horizontal o vertical) para microservicios o contenedores y reporta el cumplimiento de los SLO y el costo o uso de recursos.\nResponde Dudoso si trata otro entorno (borde, serverless), solo caracteriza cargas o asigna recursos sin escalar réplicas.\nResponde No si trata otra tarea (descarga de tareas al borde, migración de máquinas virtuales, depuración de fallos) o no evalúa una estrategia.',
    cat: { name: 'Estrategia', what: 'la estrategia principal de escalado', opts: [
      ['Reactiva (umbrales)', 'reglas por umbral, como el Horizontal Pod Autoscaler.'],
      ['Predictiva (series de tiempo)', 'pronostica la carga (ARIMA, LSTM, redes de grafos) y escala por adelantado.'],
      ['Aprendizaje automático', 'modelos supervisados u optimización bayesiana que estiman el efecto de escalar.'],
      ['Aprendizaje por refuerzo', 'Q-learning, DQN u otros agentes que aprenden la política.'],
      ['Modelos de colas / control', 'teoría de colas, control realimentado o modelos analíticos de latencia.'],
      ['Otra', 'revisiones, caracterización de cargas, bancos de prueba u otras.']
    ] },
    datasets: 'DeathStarBench, TrainTicket, Sock Shop, trazas de Alibaba o de Google', metrics: '% de violaciones de SLO, latencia p99, núcleos o costo', datosNote: 'Si hay varias aplicaciones, reporta el promedio.',
    calArea: 'sistemas distribuidos o computación en la nube', venues: 'OSDI, ASPLOS, EuroSys, USENIX ATC, ACM SoCC, IEEE TCC, IEEE TPDS',
    metric: { name: '¿Reporta violaciones de SLO?', what: 'el porcentaje de violaciones de SLO (o la latencia de cola frente al objetivo)', label: 'SLO' },
    limEx: 'una sola aplicación de prueba, cargas sintéticas, un clúster pequeño'
  },
  out: { edge: 'edge computing', serverless: 'serverless' },
  outOn: ['edge'],
  outRe: { edge: /\b(sin|excepto|salvo)\s+(la\s+)?(computaci[oó]n en el borde|edge)/i },
  rules: [
    { re: /autoescal\w*|auto-?scal\w*|microservicios?|microservices?/i, c: 0, t: 'microservice autoscaling' },
    { re: /kubernetes|contenedores?|containers?/i, c: 0, t: 'container scaling' },
    { re: /aprendizaje por refuerzo|reinforcement learning/i, c: 1, t: 'reinforcement learning' },
    { re: /predicci[oó]n de (la )?carga|workload prediction|pron[oó]stic\w*/i, c: 1, t: 'workload prediction' },
    { re: /estrategias?|pol[ií]ticas?/i, c: 1, t: 'autoscaling polic*' },
    { re: /teor[ií]a de colas|queu(e|ing)|teor[ií]a de control|control theory/i, c: 1, t: 'queueing model' }
  ],
  evalTerms: ['SLO violation', 'tail latency', 'DeathStarBench'],
  keyTerms: [
    [/\b(auto-?scal\w*|autoescal\w*|elastic\w*|resource provisioning|aprovisionamiento|microservices?|microservicios?|Kubernetes|containers?|contenedores)\b/gi, 'c1'],
    [/\b(reinforcement learning|Q-learning|DQN|LSTM|ARIMA|CNN|Bayesian optimi[sz]ation|queu(e|ing) models?|control theory|workload predict\w*|forecast\w*|aprendizaje por refuerzo|pron[oó]stic\w*|predicci[oó]n de (la )?carga|teor[ií]a de control)\b/gi, 'c2'],
    [/\b(edge computing|mobile edge|offloading|serverless|computaci[oó]n en el borde)\b/gi, 'ex']
  ],
  papers: [
    ['lorido', 'Lorido-Botran', 2014, 'A Review of Auto-scaling Techniques for Elastic Applications in Cloud Environments', 'Journal of Grid Computing', 'journal', 950, 'PDF', 'Otra',
      Object.assign({ archEn: 'a review and classification of cloud auto-scaling techniques', archEs: 'una revisión y clasificación de técnicas de autoescalado en la nube', resp: ['q', 'Revisión clásica, anterior a los microservicios.'] }, REV, CLOUD)],
    ['qu18', 'Qu', 2018, 'Auto-scaling Web Applications in Clouds: A Taxonomy and Survey', 'ACM Computing Surveys', 'journal', 550, 'arXiv', 'Otra',
      Object.assign({ authors: 'Chenhao Qu, Rodrigo N. Calheiros, Rajkumar Buyya', archEn: 'a taxonomy and survey of auto-scaling for web applications', archEs: 'una taxonomía y revisión del autoescalado de aplicaciones web', resp: ['q', 'Revisión útil como marco; anterior al rango.'] }, REV, CLOUD)],
    ['calheiros', 'Calheiros', 2015, 'Workload Prediction Using ARIMA Model and Its Impact on Cloud Applications’ QoS', 'IEEE Transactions on Cloud Computing', 'journal', 900, 'PDF', 'Predictiva (series de tiempo)',
      Object.assign({ archEn: 'an ARIMA workload predictor for proactive provisioning', archEs: 'un predictor de carga ARIMA para aprovisionar de forma proactiva', dataset: 'trazas de Wikimedia', datasetEn: 'Wikimedia traces', metric: 'QoS (tiempo de respuesta)', metricEn: 'QoS (response time)' }, CLOUD)],
    ['borg', 'Verma', 2015, 'Large-scale cluster management at Google with Borg', 'EuroSys', 'conf', 2200, 'PDF', 'Otra',
      { archEn: 'the Borg cluster manager', archEs: 'el gestor de clústeres Borg', dataset: 'clústeres de Google', datasetEn: 'Google clusters', metric: 'utilización', metricEn: 'utilisation', taskEn: 'cluster management', taskEs: 'la gestión de clústeres', verbEn: 'describes', verbEs: 'describe', resp: ['q', 'Sistema base de orquestación; no evalúa el autoescalado.'] }],
    ['dsb', 'Gan', 2019, 'An Open-Source Benchmark Suite for Microservices and Their Hardware-Software Implications for Cloud & Edge Systems', 'ASPLOS', 'conf', 750, 'PDF', 'Otra',
      { archEn: 'DeathStarBench, a suite of end-to-end microservice applications', archEs: 'DeathStarBench, un conjunto de aplicaciones de microservicios de punta a punta', dataset: 'DeathStarBench', metric: 'latencia de cola', metricEn: 'tail latency', taskEn: 'microservice benchmarking', taskEs: 'la evaluación comparativa de microservicios', verbEn: 'presents', verbEs: 'presenta', resp: ['q', 'Presenta un banco de pruebas, no una estrategia de escalado.'] }],
    ['seer', 'Gan', 2019, 'Seer: Leveraging Big Data to Navigate the Complexity of Performance Debugging in Cloud Microservices', 'ASPLOS', 'conf', 320, 'PDF', 'Aprendizaje automático',
      { archEn: 'a CNN and LSTM model that anticipates QoS violations from traces', archEs: 'un modelo CNN y LSTM que anticipa violaciones de QoS a partir de trazas', dataset: 'DeathStarBench', metric: 'exactitud de detección', metricEn: 'detection accuracy', taskEn: 'performance debugging', taskEs: 'la depuración del rendimiento', resp: ['q', 'Anticipa violaciones de QoS para depurar; no escala recursos.'] }],
    ['trainticket', 'Zhou', 2018, 'Fault Analysis and Debugging of Microservice Systems: Industrial Survey, Benchmark System, and Empirical Study', 'IEEE TSE', 'journal', 450, 'PDF', 'Otra',
      { archEn: 'an industrial survey and the TrainTicket benchmark system', archEs: 'una encuesta industrial y el sistema de referencia TrainTicket', dataset: 'TrainTicket', metric: '—', taskEn: 'microservice fault debugging', taskEs: 'la depuración de fallos en microservicios', verbEn: 'presents', verbEs: 'presenta', resp: ['q', 'Presenta TrainTicket; trata depuración de fallos, no escalado.'] }],
    ['firm', 'Qiu', 2020, 'FIRM: An Intelligent Fine-grained Resource Management Framework for SLO-Oriented Microservices', 'OSDI', 'conf', 320, 'PDF', 'Aprendizaje por refuerzo',
      { archEn: 'an SVM that finds critical microservices plus a reinforcement learning agent that reprovisions them', archEs: 'una SVM que encuentra los microservicios críticos y un agente de aprendizaje por refuerzo que les reasigna recursos', dataset: 'DeathStarBench y TrainTicket', datasetEn: 'DeathStarBench and TrainTicket' }],
    ['autopilot', 'Rzadca', 2020, 'Autopilot: Workload Autoscaling at Google', 'EuroSys', 'conf', 280, 'PDF', 'Predictiva (series de tiempo)',
      { archEn: 'an autoscaler that sets container limits from usage histories and an ensemble of recommenders', archEs: 'un autoescalador que fija los límites de los contenedores a partir de historiales de uso y un conjunto de recomendadores', dataset: 'clústeres de producción de Google', datasetEn: 'Google production clusters', metric: 'holgura y eventos OOM', metricEn: 'slack and OOM events' }],
    ['microscaler', 'Yu', 2019, 'Microscaler: Automatic Scaling for Microservices with an Online Learning Approach', 'IEEE ICWS', 'conf', 130, 'PDF', 'Aprendizaje automático',
      { archEn: 'a service-power metric with Bayesian optimisation to scale the right services', archEs: 'una métrica de potencia de servicio con optimización bayesiana para escalar los servicios adecuados', dataset: 'Sock Shop' }],
    ['rossi', 'Rossi', 2019, 'Horizontal and Vertical Scaling of Container-based Applications using Reinforcement Learning', 'IEEE CLOUD', 'conf', 220, 'PDF', 'Aprendizaje por refuerzo',
      { archEn: 'model-based reinforcement learning that combines horizontal and vertical scaling', archEs: 'aprendizaje por refuerzo basado en modelo que combina escalado horizontal y vertical', dataset: 'Docker Swarm (simulado)', datasetEn: 'Docker Swarm (simulated)' }],
    ['qlearn', 'Horovitz', 2018, 'Efficient Cloud Auto-Scaling with SLA Objective Using Q-Learning', 'IEEE FiCloud', 'conf', 90, 'PDF', 'Aprendizaje por refuerzo',
      Object.assign({ archEn: 'a Q-learning autoscaler with an SLA objective', archEs: 'un autoescalador con Q-learning y un objetivo de SLA', dataset: 'aplicación web en Kubernetes', datasetEn: 'web application on Kubernetes', metric: 'violaciones de SLA', metricEn: 'SLA violations' }, CLOUD)],
    ['hpa', 'Nguyen', 2020, 'Horizontal Pod Autoscaling in Kubernetes for Elastic Container Orchestration', 'Sensors', 'journal', 320, 'PDF', 'Reactiva (umbrales)',
      { archEn: 'an experimental study of the Kubernetes Horizontal Pod Autoscaler and its metrics', archEs: 'un estudio experimental del Horizontal Pod Autoscaler de Kubernetes y sus métricas', dataset: 'clúster Kubernetes', datasetEn: 'Kubernetes cluster', metric: 'tiempo de respuesta', metricEn: 'response time' }],
    ['coulson', 'Coulson', 2020, 'Adaptive Microservice Scaling for Elastic Applications', 'IEEE Internet of Things Journal', 'journal', 60, 'locked', 'Aprendizaje automático',
      { archEn: 'a self-adaptive scaler that learns the effect of scaling decisions', archEs: 'un escalador autoadaptativo que aprende el efecto de cada decisión de escalado', dataset: 'aplicación de microservicios de prueba', datasetEn: 'test microservice application' }],
    ['sinan', 'Zhang', 2021, 'Sinan: ML-Based and QoS-Aware Resource Management for Cloud Microservices', 'ASPLOS', 'conf', 270, 'PDF', 'Aprendizaje automático',
      { archEn: 'a CNN and boosted trees that predict latency and guide per-tier allocation', archEs: 'una CNN y árboles potenciados que predicen la latencia y guían la asignación por nivel', dataset: 'DeathStarBench' }],
    ['alibaba', 'Luo', 2021, 'Characterizing Microservice Dependency and Performance: Alibaba Trace Analysis', 'ACM SoCC', 'conf', 230, 'PDF', 'Otra',
      { archEn: 'an analysis of large-scale microservice traces from Alibaba', archEs: 'un análisis de trazas de microservicios a gran escala de Alibaba', dataset: 'trazas de Alibaba 2021', datasetEn: 'Alibaba 2021 traces', metric: '—', taskEn: 'microservice workload characterisation', taskEs: 'la caracterización de cargas de microservicios', verbEn: 'analyses', verbEs: 'analiza', resp: ['q', 'Caracteriza cargas reales; sirve como datos, no evalúa escaladores.'] }],
    ['toka', 'Toka', 2021, 'Machine Learning-Based Scaling Management for Kubernetes Edge Clusters', 'IEEE TNSM', 'journal', 160, 'PDF', 'Predictiva (series de tiempo)',
      { archEn: 'an ensemble of AR, HTM and LSTM forecasters that drives the Kubernetes autoscaler', archEs: 'un conjunto de pronosticadores AR, HTM y LSTM que guía el autoescalador de Kubernetes', dataset: 'trazas de carga web', datasetEn: 'web workload traces', resp: ['q', 'Escala clústeres en el borde; aplicable a microservicios con cautela.'] }],
    ['kosmos', 'Baresi', 2021, 'KOSMOS: Vertical and Horizontal Resource Autoscaling for Kubernetes', 'ICSOC', 'conf', 40, 'PDF', 'Modelos de colas / control',
      { archEn: 'a control-theoretical autoscaler that combines vertical and horizontal scaling', archEs: 'un autoescalador basado en teoría de control que combina escalado vertical y horizontal', dataset: 'aplicaciones de prueba en Kubernetes', datasetEn: 'benchmark applications on Kubernetes' }],
    ['deepscaling', 'Wang', 2022, 'DeepScaling: Microservices AutoScaling for Stable CPU Utilization in Large Scale Cloud Systems', 'ACM SoCC', 'conf', 70, 'arXiv', 'Predictiva (series de tiempo)',
      { archEn: 'a spatio-temporal graph network that forecasts load and a DQN that scales towards a target CPU usage', archEs: 'una red de grafos espacio-temporal que pronostica la carga y una DQN que escala hacia un uso de CPU objetivo', dataset: 'servicios de Ant Group', datasetEn: 'Ant Group services', metric: 'estabilidad de CPU y violaciones de SLO', metricEn: 'CPU stability and SLO violations' }],
    ['madu', 'Luo', 2022, 'The Power of Prediction: Microservice Auto Scaling via Workload Learning', 'ACM SoCC', 'conf', 60, 'PDF', 'Predictiva (series de tiempo)',
      { archEn: 'a workload learner that predicts per-microservice load from call graphs before scaling', archEs: 'un modelo que aprende la carga de cada microservicio a partir de los grafos de llamadas antes de escalar', dataset: 'trazas de Alibaba', datasetEn: 'Alibaba traces' }],
    ['burst', 'Abdullah', 2022, 'Burst-Aware Predictive Autoscaling for Containerized Microservices', 'IEEE Transactions on Services Computing', 'journal', 70, 'PDF', 'Predictiva (series de tiempo)',
      { archEn: 'a burst-aware workload predictor that provisions containers ahead of demand', archEs: 'un predictor de carga sensible a ráfagas que aprovisiona contenedores antes de la demanda', dataset: 'trazas web y Sock Shop', datasetEn: 'web traces and Sock Shop' }],
    ['erms', 'Luo', 2023, 'Erms: Efficient Resource Management for Shared Microservices with SLA Guarantees', 'ASPLOS', 'conf', 70, 'PDF', 'Modelos de colas / control',
      { archEn: 'per-microservice latency models that compute container counts and scheduling priorities', archEs: 'modelos de latencia por microservicio que calculan el número de contenedores y las prioridades', dataset: 'DeathStarBench y trazas de Alibaba', datasetEn: 'DeathStarBench and Alibaba traces' }],
    ['gymhpa', 'Santos', 2023, 'gym-hpa: Efficient Auto-Scaling via Reinforcement Learning for Complex Microservice-based Applications in Kubernetes', 'IEEE/IFIP NOMS', 'conf', 50, 'PDF', 'Aprendizaje por refuerzo',
      { archEn: 'an OpenAI Gym environment and RL agents trained to scale Kubernetes deployments', archEs: 'un entorno de OpenAI Gym y agentes de aprendizaje por refuerzo entrenados para escalar despliegues de Kubernetes', dataset: 'Online Boutique y Redis', datasetEn: 'Online Boutique and Redis', metric: 'latencia y costo', metricEn: 'latency and cost' }],
    ['aware', 'Qiu', 2023, 'AWARE: Automate Workload Autoscaling with Reinforcement Learning in Production Cloud Systems', 'USENIX ATC', 'conf', 40, 'PDF', 'Aprendizaje por refuerzo',
      { archEn: 'meta-learned RL autoscalers with a safe fallback for production workloads', archEs: 'autoescaladores con aprendizaje por refuerzo y metaaprendizaje, con un respaldo seguro para cargas de producción', dataset: 'cargas de producción y DeathStarBench', datasetEn: 'production workloads and DeathStarBench' }],
    ['cilantro', 'Bhardwaj', 2023, 'Cilantro: Performance-Aware Resource Allocation for General Objectives via Online Feedback', 'OSDI', 'conf', 30, 'PDF', 'Aprendizaje automático',
      { archEn: 'an online-learning allocator that optimises general objectives from feedback', archEs: 'un asignador con aprendizaje en línea que optimiza objetivos generales a partir de la retroalimentación', dataset: 'clúster multiinquilino', datasetEn: 'multi-tenant cluster', metric: 'utilidad y violaciones de SLO', metricEn: 'utility and SLO violations', resp: ['q', 'Asigna recursos con objetivos generales; el autoescalado es un caso.'] }],
    ['kscale', 'KScale', 2024, 'Predictive autoscaling of Kubernetes microservices with LSTM forecasts', 'Repositorio institucional', 'thesis', 0, 'PDF', 'Predictiva (series de tiempo)',
      { authors: 'Tesis de maestría (ejemplo ficticio)', archEn: 'an LSTM forecaster that feeds custom metrics to the Kubernetes autoscaler', archEs: 'un pronosticador LSTM que alimenta métricas personalizadas al autoescalador de Kubernetes', dataset: 'Sock Shop', resp: ['ok', 'Escala microservicios con pronósticos LSTM y mide violaciones de SLO.'], lim: ['Un solo banco de pruebas en un clúster pequeño.', 'A single benchmark on a small cluster.'] }],
    ['shahrad', 'Shahrad', 2020, 'Serverless in the Wild: Characterizing and Optimizing the Serverless Workload at a Large Cloud Provider', 'USENIX ATC', 'conf', 850, 'PDF', 'Predictiva (series de tiempo)',
      { archEn: 'a hybrid histogram policy that predicts function invocations to cut cold starts', archEs: 'una política de histogramas híbrida que predice invocaciones de funciones para reducir los arranques en frío', dataset: 'trazas de Azure Functions', datasetEn: 'Azure Functions traces', metric: 'arranques en frío', metricEn: 'cold starts', taskEn: 'serverless resource management', taskEs: 'la gestión de recursos serverless', resp: ['q', 'Trata funciones serverless; la idea de predicción es transferible.'] }],
    ['mao17', 'Mao', 2017, 'A Survey on Mobile Edge Computing: The Communication Perspective', 'IEEE Communications Surveys & Tutorials', 'journal', 5000, 'arXiv', 'Otra',
      Object.assign({ archEn: 'a survey of mobile edge computing from the communication perspective', archEs: 'una revisión de la computación en el borde móvil desde las comunicaciones', resp: OFF('Trata computación en el borde, fuera del alcance.') }, REV, EDGE)],
    ['offload', 'Tran', 2019, 'Joint Task Offloading and Resource Allocation for Multi-Server Mobile-Edge Computing Networks', 'IEEE Transactions on Vehicular Technology', 'journal', 1000, 'arXiv', 'Otra',
      Object.assign({ archEn: 'joint task offloading and resource allocation across edge servers', archEs: 'la asignación conjunta de tareas y recursos entre servidores en el borde', dataset: 'simulación', datasetEn: 'simulation', metric: 'utilidad del sistema', metricEn: 'system utility', resp: OFF('Trata descarga de tareas al borde, fuera del alcance.') }, EDGE)],
    ['pema', 'Hossen', 2022, 'PEMA: Practical Efficient Microservice Autoscaling with QoS Assurance', 'ACM HPDC', 'conf', 40, 'PDF', 'Modelos de colas / control',
      { archEn: 'a lightweight feedback controller that trims resources while meeting QoS', archEs: 'un controlador de retroalimentación ligero que reduce recursos sin incumplir la calidad de servicio', dataset: 'TrainTicket y Sock Shop', datasetEn: 'TrainTicket and Sock Shop' }],
    ['graphphpa', 'Nguyen', 2022, 'Graph-PHPA: Graph-based Proactive Horizontal Pod Autoscaling for Microservices using LSTM-GNN', 'IEEE CloudNet', 'conf', 40, 'locked', 'Predictiva (series de tiempo)',
      { archEn: 'an LSTM-GNN that forecasts load over the microservice graph', archEs: 'una LSTM-GNN que predice la carga sobre el grafo de microservicios', dataset: 'Bookinfo en Kubernetes', datasetEn: 'Bookinfo on Kubernetes' }],
    ['autothrottle', 'Wang', 2024, 'Autothrottle: A Practical Bi-Level Approach to Resource Management for SLO-Targeted Microservices', 'USENIX NSDI', 'conf', 40, 'PDF', 'Aprendizaje por refuerzo',
      { archEn: 'a bi-level controller: per-service CPU throttling plus a learned application-level target', archEs: 'un control en dos niveles: limitación de CPU por servicio y un objetivo aprendido para la aplicación', dataset: 'DeathStarBench (Social Network y Hotel Reservation)', datasetEn: 'DeathStarBench (Social Network and Hotel Reservation)' }],
    ['tang22', 'Tang', 2022, 'Deep Reinforcement Learning for Task Offloading in Mobile Edge Computing Systems', 'IEEE Transactions on Mobile Computing', 'journal', 600, 'arXiv', 'Otra',
      Object.assign({ archEn: 'deep reinforcement learning for offloading tasks to edge nodes', archEs: 'el aprendizaje por refuerzo profundo para descargar tareas a nodos en el borde', dataset: 'simulación', datasetEn: 'simulation', metric: 'tareas descartadas y retardo', metricEn: 'dropped tasks and delay', resp: OFF('Trata computación en el borde, fuera del alcance.') }, EDGE)]
  ],
  authorLinks: [['dsb', 'seer'], ['dsb', 'sinan'], ['seer', 'sinan'], ['firm', 'aware'], ['alibaba', 'madu'], ['alibaba', 'erms'], ['madu', 'erms'], ['borg', 'autopilot'], ['qu18', 'calheiros']],
  notes: {
    firm: 'Incluir: ◆ fundacional (FIRM, OSDI 2020); aceptado por el asesor.',
    toka: 'Dudoso · Tema: clústeres en el borde; revisar si aplica a microservicios.',
    cilantro: 'Dudoso · Tema: asignación de recursos general; el autoescalado es un caso.',
    kscale: 'Dudoso · Calidad: tesis de maestría; consultar al asesor si se acepta.',
    seer: 'Descartar · Tema: depuración del rendimiento, no escalado.',
    qlearn: 'Descartar · Año: 2018 fuera del alcance.',
    qu18: 'Descartar · Año: 2018 fuera del alcance.'
  },
  rel: {
    sinan: { ref: ['seer', 'dsb', 'firm', 'autopilot', 'borg', 'microscaler'], cit: ['erms', 'madu', 'aware', 'deepscaling', 'kscale'], sim: ['gymhpa'], aut: [] },
    erms: { ref: ['sinan', 'firm', 'alibaba', 'dsb', 'autopilot', 'madu'], cit: ['kscale'], sim: ['cilantro'], aut: [] },
    madu: { ref: ['alibaba', 'sinan', 'firm'], cit: ['erms'], sim: ['deepscaling'], aut: [] }
  },
  col: {
    sinan: 'inc', erms: 'inc', madu: 'inc', deepscaling: 'inc', burst: 'inc', gymhpa: 'inc', aware: 'inc', kosmos: 'inc', firm: 'inc',
    toka: 'dud', cilantro: 'dud', kscale: 'dud',
    seer: 'des', qlearn: 'des', qu18: 'des',
    autopilot: 'pre', alibaba: 'pre', rossi: 'pre'
  },
  base: ['burst', 'kosmos', 'toka', 'qlearn', 'qu18', 'rossi'],
  seeds: [
    { id: 'sinan', parent: 'root', date: '21 nov' },
    { id: 'erms', parent: 'sinan', date: '22 nov' },
    { id: 'madu', parent: 'erms', date: '22 nov' }
  ],
  results: [
    { id: 'sinan', src: 'SIG' }, { id: 'erms', src: 'SI' }, { id: 'deepscaling', src: 'SG' },
    { id: 'graphphpa', src: 'I' }, { id: 'pema', src: 'SG' }, { id: 'autothrottle', src: 'I' },
    { id: 'mao17', src: 'S', out: 'edge' }, { id: 'tang22', src: 'I', out: 'edge' }
  ],
  initialResults: { sinan: 'pre', erms: 'pre', deepscaling: 'pre', graphphpa: 'sin', pema: 'sin', autothrottle: 'sin', mao17: 'des:Tema', tang22: 'des:Tema' },
  duplicates: [['SIG', 'sinan'], ['SI', 'erms'], ['SG', 'deepscaling']],
  areaTerms: ['auto-scaling', 'elastic scaling', 'resource provisioning', 'horizontal scaling'],
  termGain: { 'elastic scaling': 5, 'resource provisioning': 13, 'horizontal scaling': 4 },
  keyPapers: ['sinan', 'firm', 'erms', 'autopilot'],
  examples: [
    {
      q: '¿Qué estrategias de autoescalado reducen el costo sin incumplir los SLO de los microservicios?',
      concepts: [
        { terms: ['microservice autoscaling', 'auto-scaling'] },
        { terms: ['autoscaling polic*', 'reinforcement learning', 'workload prediction'], op: 'AND' }
      ],
      extraNot: [],
      suggest: [
        ['elastic scaling', '0'], ['resource provisioning', '0'], ['horizontal scaling', '0'],
        ['queueing model', '1'], ['Bayesian optimization', '1'], ['control theory', '1'],
        ['SLO', 'own'], ['tail latency', 'own'],
        ['edge computing', 'not'], ['VM placement', 'not'], ['serverless', 'not']
      ]
    },
    {
      q: '¿Cómo se comparan el aprendizaje por refuerzo y la predicción de carga para autoescalar microservicios, sin computación en el borde?',
      concepts: [
        { terms: ['microservice autoscaling', 'auto-scaling'] },
        { terms: ['reinforcement learning', 'workload prediction'], op: 'AND' }
      ],
      extraNot: ['VM migration'],
      suggest: [
        ['elastic scaling', '0'], ['horizontal scaling', '0'],
        ['Q-learning', '1'], ['LSTM', '1'], ['ARIMA', '1'],
        ['SLO', 'own'], ['cost', 'own'],
        ['serverless', 'not']
      ]
    },
    {
      q: '¿Qué autoescaladores para contenedores en Kubernetes se publicaron en los últimos 3 años?',
      concepts: [
        { terms: ['container scaling', 'microservice autoscaling'] },
        { terms: [], op: 'AND' }
      ],
      extraNot: [],
      suggest: [
        ['auto-scaling', '0'], ['Horizontal Pod Autoscaler', '0'],
        ['vertical scaling', '1'], ['reinforcement learning', '1'], ['control theory', '1'],
        ['survey', 'own'],
        ['edge computing', 'not']
      ]
    }
  ],
  state: { locked: 'graphphpa', advDud: 'kscale', foundational: 'firm', lecCur: 'autopilot' }
};

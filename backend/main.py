import asyncio
import json
import torch
import redis.asyncio as redis
from fastapi import FastAPI, BackgroundTasks, HTTPException
from aiokafka import AIOKafkaConsumer
from contextlib import asynccontextmanager

# Import ML Models
from ml_pipeline.qos.br_lstm import BRLSTM
from ml_pipeline.ddos.detector import DDoSDetector
from ml_pipeline.rca.gnn_gsl import RCAGNN

# Configuration
KAFKA_BOOTSTRAP_SERVERS = "localhost:9092"
KAFKA_TOPIC = "network-telemetry-flows"
REDIS_URL = "redis://localhost:6379"
REMEDIATION_WEBHOOK_URL = "/api/v1/webhook/remediate"

# Global model state
models = {}

async def consume_telemetry():
    """
    Background task to consume from Kafka, run inference, and sink to Redis.
    """
    consumer = AIOKafkaConsumer(
        KAFKA_TOPIC,
        bootstrap_servers=KAFKA_BOOTSTRAP_SERVERS,
        group_id="inference-engine-group"
    )
    
    redis_client = redis.from_url(REDIS_URL, decode_responses=True)
    await consumer.start()
    
    try:
        async for msg in consumer:
            flow_data = json.loads(msg.value.decode('utf-8'))
            flow_id = flow_data.get("flow_id")
            
            # --- Inference Phase ---
            # 1. QoS Prediction (Placeholder logic for sequence prep)
            dummy_qos_input = torch.randn(1, 10, 3)
            with torch.no_grad():
                mu, sigma = models["qos"](dummy_qos_input)
            
            # 2. DDoS Detection (Placeholder logic for sequence/matrix prep)
            dummy_ddos_seq = torch.randn(1, 10, 10)
            dummy_ddos_matrix = torch.randn(1, 1, 4, 4)
            with torch.no_grad():
                ddos_prob = models["ddos"](dummy_ddos_seq, dummy_ddos_matrix)
            
            # 3. RCA Classification (Placeholder for node feature prep)
            dummy_gnn_x = torch.randn(20, 16)
            with torch.no_grad():
                rca_out = models["rca"](dummy_gnn_x)
            
            # --- Sink results to Redis TimeSeries ---
            # TS.ADD key timestamp value
            ts = int(msg.timestamp / 1000) if msg.timestamp else int(asyncio.get_event_loop().time())
            
            pipe = redis_client.pipeline()
            # Push QoS mean/sigma
            await redis_client.execute_command("TS.ADD", f"qos:mu:{flow_id}", "*", mu.item())
            await redis_client.execute_command("TS.ADD", f"qos:sigma:{flow_id}", "*", sigma.item())
            # Push DDoS probability
            await redis_client.execute_command("TS.ADD", f"ddos:prob:{flow_id}", "*", ddos_prob.item())
            
            # Closed-Loop Trigger: If DDoS probability > 0.9, call remediation
            if ddos_prob.item() > 0.9:
                await trigger_remediation(flow_id, "DDoS_DETECTED")
                
    finally:
        await consumer.stop()
        await redis_client.close()

async def trigger_remediation(node_id, reason):
    """
    Internal helper to simulate triggering the remediation webhook.
    """
    print(f"ALERT: Critical anomaly detected on {node_id} ({reason}). Triggering remediation...")
    # In a real scenario, this would be an actual HTTP call to the local webhook
    pass

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Load models on startup
    print("Initializing PyTorch models...")
    models["qos"] = BRLSTM(input_dim=3, hidden_dim=64)
    models["ddos"] = DDoSDetector(input_dim=10, matrix_size=4)
    models["rca"] = RCAGNN(in_channels=16, hidden_channels=32, out_channels=5)
    
    # Set to evaluation mode
    for m in models.values():
        m.eval()
    
    # Start Kafka Consumer background task
    task = asyncio.create_task(consume_telemetry())
    yield
    # Cleanup
    task.cancel()

app = FastAPI(title="Network Telemetry Inference Engine", lifespan=lifespan)

@app.post("/api/v1/webhook/remediate")
async def remediate(payload: dict):
    """
    Closed-loop automation endpoint. 
    Generates a RESTCONF payload to isolate/reroute traffic.
    """
    node_id = payload.get("node_id", "unknown")
    reason = payload.get("reason", "unknown")
    
    # Mock RESTCONF Payload for Nokia SR Linux / OpenConfig
    restconf_payload = {
        "ietf-interfaces:interfaces": {
            "interface": [
                {
                    "name": "ethernet-1/1",
                    "description": f"Isolating node due to {reason}",
                    "enabled": False
                }
            ]
        }
    }
    
    return {
        "status": "success",
        "action": "NODE_ISOLATION",
        "node_id": node_id,
        "payload_sent": restconf_payload
    }

@app.get("/health")
async def health():
    return {"status": "running", "models_loaded": list(models.keys())}

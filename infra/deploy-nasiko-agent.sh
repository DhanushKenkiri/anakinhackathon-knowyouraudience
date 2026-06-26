#!/bin/bash
# Deploy the SignalAI A2A agent onto the running Nasiko control plane.
# Run ON the Nasiko VM after the agent dir has been copied to ~/nasiko/agents/signalai-agent.
set -euo pipefail

AGENT=signalai-agent
DIR="$HOME/nasiko/agents/$AGENT"

# The redis-listener searches for "Agentcard.json" (lowercase c); ship both spellings.
cp -f "$DIR/AgentCard.json" "$DIR/Agentcard.json"

echo "Publishing deploy_agent command for '$AGENT'…"
sudo docker exec redis redis-cli XADD orchestration:commands '*' \
  command deploy_agent \
  agent_name "$AGENT" \
  agent_path "/app/agents/$AGENT" \
  base_url http://nasiko-backend:8000 \
  upload_type directory

echo "Building (watch): sudo docker logs nasiko-redis-listener -f"
echo "After ~90s:       sudo docker ps | grep $AGENT"
echo "Test via Kong:    curl http://localhost:9100/agents/$AGENT/.well-known/agent-card.json"

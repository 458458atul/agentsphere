import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.routes';
import agentRoutes from './routes/agent.routes';
import promptRoutes from './routes/prompt.routes';
import toolRoutes from './routes/tool.routes';
import knowledgeRoutes from './routes/knowledge.routes';
import executionRoutes from './routes/execution.routes';
import approvalRoutes from './routes/approval.routes';
import teamRoutes from './routes/team.routes'; // Naya import

dotenv.config();

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/agents', agentRoutes);
app.use('/api/v1/agents/:id/prompts', promptRoutes);
app.use('/api/v1/tools', toolRoutes);
app.use('/api/v1/knowledge', knowledgeRoutes);
app.use('/api/v1/executions', executionRoutes);
app.use('/api/v1/approvals', approvalRoutes);
app.use('/api/v1/team', teamRoutes); // Naya route

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log('Server running on port ' + PORT);
});
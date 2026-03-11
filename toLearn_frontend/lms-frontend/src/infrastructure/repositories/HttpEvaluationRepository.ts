import type { Evaluation } from '@domain/models/Evaluation';
import type { EvaluationResult } from '@domain/models/EvaluationResult';
import type { CreateEvaluationDto, UpdateEvaluationDto } from "@domain/dtos/EvaluationDto";
import type { EvaluationRepository } from '@domain/repositories/EvaluationRepository';
import { httpClient } from "@infrastructure/http/HttpClient";

export class HttpEvaluationRepository implements EvaluationRepository {
    private readonly httpClient = httpClient;
    private readonly baseUrl = '/evaluations';

    async getById(id: string, token: string): Promise<Evaluation | null> {
        try {
            return await this.httpClient.get<Evaluation>(`${this.baseUrl}/${id}`, token);
        } catch (error) {
            console.error("Error fetching evaluation:", error);
            return null;
        }
    }

    async submitQuiz(id: string, answers: { questionId: string, answerId: string }[], token: string): Promise<EvaluationResult | null> {
        try {
            return await this.httpClient.post<EvaluationResult>(`${this.baseUrl}/${id}/submit`, { answers }, token);
        } catch (error) {
            console.error("Error submitting quiz:", error);
            return null;
        }
    }

    async create(data: CreateEvaluationDto, token: string): Promise<boolean> {
        try {
            await this.httpClient.post<void>(this.baseUrl, data, token);
            return true;
        } catch (error) {
            console.error('Error creating evaluation:', error);
            return false;
        }
    }

    async update(id: string, data: UpdateEvaluationDto, token: string): Promise<boolean> {
        try {
            await this.httpClient.patch<void>(`${this.baseUrl}/${id}`, data, token);
            return true;
        } catch (error) {
            console.error('Error updating evaluation:', error);
            return false;
        }
    }

    async delete(id: string, token: string): Promise<boolean> {
        try {
            await this.httpClient.delete<void>(`${this.baseUrl}/${id}`, token);
            return true;
        } catch (error) {
            console.error('Error deleting evaluation:', error);
            return false;
        }
    }
}

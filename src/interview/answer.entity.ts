import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class Answer {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  interviewId: number;

  @Column('text')
  question: string;

  @Column('text')
  answer: string;

  @Column()
  score: number;

  @Column('text')
  feedback: string;
}

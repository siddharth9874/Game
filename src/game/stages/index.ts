import { SportMechanicId } from '../GameState';
import { SportsStageController, StageContext } from '../StageCommon';
import { ArcheryStage } from './ArcheryStage';
import { BaseballStage } from './BaseballStage';
import { BasketballStage } from './BasketballStage';
import { BowlingStage } from './BowlingStage';
import { CricketStage } from './CricketStage';
import { DiscThrowStage } from './DiscThrowStage';
import { FinalStage } from './FinalStage';
import { FootballStage } from './FootballStage';
import { GolfStage } from './GolfStage';
import { JavelinStage } from './JavelinStage';
import { RunToAnswerStage } from './RunToAnswerStage';
import { TableTennisStage } from './TableTennisStage';
import { TennisStage } from './TennisStage';

export function createSportsStage(sport: SportMechanicId, ctx: StageContext): SportsStageController {
  switch (sport) {
    case 'archery':
      return new ArcheryStage(ctx);
    case 'javelin':
      return new JavelinStage(ctx);
    case 'football':
      return new FootballStage(ctx);
    case 'cricket':
      return new CricketStage(ctx);
    case 'basketball':
      return new BasketballStage(ctx);
    case 'bowling':
      return new BowlingStage(ctx);
    case 'golf':
      return new GolfStage(ctx);
    case 'tennis':
      return new TennisStage(ctx);
    case 'baseball':
      return new BaseballStage(ctx);
    case 'disc-throw':
      return new DiscThrowStage(ctx);
    case 'table-tennis':
      return new TableTennisStage(ctx);
    case 'run-to-answer':
      return new RunToAnswerStage(ctx);
    case 'final-championship':
      return new FinalStage(ctx);
  }
}

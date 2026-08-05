import { createContext, useContext, useReducer } from 'react'

export const QUIZ_STATUS = {
    IDLE: 'idle',
    LOADING: 'loading',
    ANSWERING: 'answering',
    ERROR: 'error',
    SHORT_QUIZ_CONFIRM: 'shortQuizConfirm',
    SUBMITTING: 'submitting',
    COMPLETED: 'completed',
}

const initialQuizState = {
    status: QUIZ_STATUS.IDLE,
    questions: [],
    currentIndex: 0,
    answers: {},
    result: null,
    error: '',
    shortQuizInfo: null,
}

function quizReducer(state, action) {
    switch (action.type) {
        case 'LOAD_START':
            return {
                ...state,
                status: QUIZ_STATUS.LOADING,
                error: '',
                result: null,
                shortQuizInfo: null,
            }

        case 'LOAD_SUCCESS':
            return {
                ...state,
                status: QUIZ_STATUS.ANSWERING,
                questions: action.payload,
                currentIndex: 0,
                answers: {},
                result: null,
                error: '',
                shortQuizInfo: null,
            }

        case 'LOAD_ERROR':
            return {
                ...state,
                status: QUIZ_STATUS.ERROR,
                error: action.payload,
                shortQuizInfo: null,
            }

        case 'SHOW_SHORT_QUIZ_CONFIRMATION':
            return {
                ...state,
                status: QUIZ_STATUS.SHORT_QUIZ_CONFIRM,
                error: '',
                shortQuizInfo: action.payload,
            }

        case 'SELECT_ANSWER':
            return {
                ...state,
                answers: {
                    ...state.answers,
                    [action.payload.questionId]: action.payload.selectedAnswer,
                },
            }

        case 'NEXT_QUESTION':
            return {
                ...state,
                currentIndex: state.currentIndex + 1,
            }

        case 'SUBMIT_START':
            return {
                ...state,
                status: QUIZ_STATUS.SUBMITTING,
                error: '',
            }

        case 'SUBMIT_SUCCESS':
            return {
                ...state,
                status: QUIZ_STATUS.COMPLETED,
                result: action.payload,
                error: '',
            }

        case 'SUBMIT_ERROR':
            return {
                ...state,
                status: QUIZ_STATUS.ANSWERING,
                error: action.payload,
            }

        case 'RESET_QUIZ':
            // return initialQuizState
            return { ...initialQuizState }
        default:
            return state
    }
}

const QuizContext = createContext(null)

export function QuizProvider({ children }) {
    const [state, dispatch] = useReducer(quizReducer, initialQuizState)

    return (
        <QuizContext.Provider value={{ state, dispatch }}>
            {children}
        </QuizContext.Provider>
    )
}

export function useQuiz() {
    const context = useContext(QuizContext)

    if (!context) {
        throw new Error('useQuiz must be used inside QuizProvider')
    }

    return context
}

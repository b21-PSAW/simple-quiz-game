import { useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getQuizQuestions, submitQuiz, TOKEN_KEY } from '../api/api'
import Quiz from '../components/Quiz'
import { QUIZ_STATUS, QuizProvider, useQuiz } from '../context/QuizContext'
import '../styles/quizzes.css'

function QuizPageContent({ onStatusChange, onSessionExpired }) {
    const navigate = useNavigate()
    const { state, dispatch } = useQuiz()

    const {
        status,
        questions,
        currentIndex,
        answers,
        result,
        error,
        shortQuizInfo,
    } = state

    const loadQuestions = useCallback(async (allowShortQuiz = false) => {
        dispatch({ type: 'LOAD_START' })

        try {
            const token = localStorage.getItem(TOKEN_KEY)

            // normally would not be executed
            if (!token) {
                dispatch({
                    type: 'LOAD_ERROR',
                    payload: 'Please log in before starting a quiz.',
                })
                return
            }

            const data = await getQuizQuestions(token, { allowShortQuiz })

            if (data?.status === 'SHORT_QUIZ_CONFIRMATION_REQUIRED') {
                dispatch({
                    type: 'SHOW_SHORT_QUIZ_CONFIRMATION',
                    payload: data,
                })
                return
            }

            dispatch({
                type: 'LOAD_SUCCESS',
                payload: data.questions,
            })
        } catch (err) {
            if (err.status === 401) {
                onSessionExpired?.()
                return
            }

            dispatch({
                type: 'LOAD_ERROR',
                payload: err.message || 'Failed to load quiz questions.',
            })
        }
    }, [dispatch])

    useEffect(() => {
        loadQuestions()
    }, [loadQuestions])

    useEffect(() => {
        if (status === QUIZ_STATUS.COMPLETED && result?.attemptId) {
            navigate(`/review/${result.attemptId}`, { replace: true })
            dispatch({ type: 'RESET_QUIZ' })
        }
    }, [status, result, navigate, dispatch])

    const currentQuestion = questions[currentIndex] || null

    const selectedAnswer = currentQuestion
        ? answers[currentQuestion._id] || ''
        : ''

    const handleSelectOption = (option) => {
        if (!currentQuestion || status !== QUIZ_STATUS.ANSWERING) return

        dispatch({
            type: 'SELECT_ANSWER',
            payload: {
                questionId: currentQuestion._id,
                selectedAnswer: option,
            },
        })
    }

    const handleQuit = () => {
        dispatch({ type: 'RESET_QUIZ' })
        navigate('/home')
    }

    const handleContinueShortQuiz = () => {
        loadQuestions(true)
    }

    const handleNext = async () => {
        if (!currentQuestion || !selectedAnswer) return

        const isLastQuestion = currentIndex === questions.length - 1

        if (!isLastQuestion) {
            dispatch({ type: 'NEXT_QUESTION' })
            return
        }

        const token = localStorage.getItem(TOKEN_KEY)

        // normally would not be executed
        // although happens during submit, LOAD_ERROR is used to show a full-page message.
        if (!token) {
            dispatch({
                type: 'LOAD_ERROR',
                payload: 'Please log in before submitting a quiz.',
            })
            return
        }

        dispatch({ type: 'SUBMIT_START' })

        try {
            const submitResult = await submitQuiz(token, answers)
            dispatch({
                type: 'SUBMIT_SUCCESS',
                payload: submitResult,
            })
        } catch (err) {
            const message = err.message || 'Failed to submit quiz.'

            // the protected submit endpoint rejected an expired or invalid login token.
            if (err.status === 401) {
                onSessionExpired?.()
                return
            }

            // Other submit failures stay on the quiz page and are shown through the global status bar.
            onStatusChange?.({
                type: 'error',
                text: message,
            })
            dispatch({
                type: 'SUBMIT_ERROR',
                payload: message,
            })
        }
    }





    if (status === QUIZ_STATUS.IDLE || status === QUIZ_STATUS.LOADING) {
        return (
            <section className="page-content">
                <div className="quiz-page">
                    <p>Loading quiz...</p>
                </div>
            </section>
        )
    }

    if (status === QUIZ_STATUS.SHORT_QUIZ_CONFIRM) {
        const availableQuestions = shortQuizInfo?.availableQuestions
        const requiredQuestions = shortQuizInfo?.requiredQuestions || 10

        return (
            <section className="page-content">
                <div className="quiz-page">
                    <p>
                        {availableQuestions
                            ? `Only ${availableQuestions} questions are currently available.`
                            : 'Fewer questions are currently available than a full quiz requires.'}
                        {' '}
                        Continue anyway? Your maximum score will be below {requiredQuestions}.
                    </p>

                    <div className="quiz-card-actions">
                        <button
                            type="button"
                            className="quiz-action quiz-action-secondary"
                            onClick={handleQuit}
                        >
                            Back to Home
                        </button>

                        <button
                            type="button"
                            className="quiz-action quiz-action-primary"
                            onClick={handleContinueShortQuiz}
                        >
                            Continue
                        </button>
                    </div>
                </div>
            </section>
        )
    }

    if (status === QUIZ_STATUS.ERROR) {
        return (
            <section className="page-content">
                <div className="quiz-page">
                    <p>{error}</p>
                    <div className="quiz-card-actions">
                        <button
                            type="button"
                            className="quiz-action quiz-action-secondary"
                            onClick={handleQuit}
                        >
                            Back to Home
                        </button>
                    </div>
                </div>
            </section>
        )
    }

    if (!currentQuestion) {
        return (
            <section className="page-content">
                <div className="quiz-page">
                    <p>No quiz questions available.</p>
                </div>
            </section>
        )
    }

    return (
        <section className="page-content">
            <div className="quiz-page">
                {/*{error && <p>{error}</p>}*/}

                <Quiz
                    questionNumber={currentIndex + 1}
                    totalQuestions={questions.length}
                    question={currentQuestion}
                    selectedAnswer={selectedAnswer}
                    onSelectOption={handleSelectOption}
                />

                <p className="quiz-warning" style={{ color: '#bf2c19', fontWeight: 'bold' }}>
                    WARNING: If you quit before submitting, your attempt will not be saved.
                </p>

                <div className="quiz-card-actions">
                    <button
                        type="button"
                        className="quiz-action quiz-action-secondary"
                        onClick={handleQuit}
                        disabled={status === QUIZ_STATUS.SUBMITTING}
                    >
                        Quit Quiz
                    </button>

                    <button
                        type="button"
                        className="quiz-action quiz-action-primary"
                        onClick={handleNext}
                        disabled={!selectedAnswer || status === QUIZ_STATUS.SUBMITTING}
                    >
                        {status === QUIZ_STATUS.SUBMITTING
                            ? 'Submitting...'
                            : currentIndex === questions.length - 1
                                ? 'Finish'
                                : 'Next Question'}
                    </button>
                </div>
            </div>
        </section>
    )
}

function QuizPage({ onStatusChange, onSessionExpired }) {
    return (
        <QuizProvider>
            <QuizPageContent onStatusChange={onStatusChange} onSessionExpired={onSessionExpired} />
        </QuizProvider>
    )
}

export default QuizPage

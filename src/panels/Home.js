import { useState } from 'react'
import {
  Panel,
  PanelHeader,
  Header,
  Group,
  Cell,
  Div,
  Button,
  FormItem,
  FormLayoutGroup,
  Input,
  Snackbar,
  Avatar
} from '@vkontakte/vkui'
import PropTypes from 'prop-types'

const API_URL = import.meta.env.VITE_BACKEND_DOMAIN_URL

export const Home = ({ id, fetchedUser }) => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const [jwt, setJwt] = useState(null)
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(false)
  const [snackbar, setSnackbar] = useState(null)

  // поля для создания проекта
  const [projectTitle, setProjectTitle] = useState('')
  const [projectDescription, setProjectDescription] = useState('')
  const [projectCategory, setProjectCategory] = useState('')
  const [projectFeedbackRequest, setProjectFeedbackRequest] = useState('')

  // поля для фидбека
  const [feedbackContent, setFeedbackContent] = useState('')
  const [feedbackCategory, setFeedbackCategory] = useState('')
  const [feedbackHelpful, setFeedbackHelpful] = useState(true)
  const [selectedProjectId, setSelectedProjectId] = useState(null)
  const [selectedProjectFeedbacks, setSelectedProjectFeedbacks] = useState([])

  const showError = (text) => {
    setSnackbar(<Snackbar onClose={() => setSnackbar(null)}>{text}</Snackbar>)
  }

  const handleSignIn = async () => {
    try {
      setLoading(true)
      const response = await fetch(`${API_URL}/api/v1/sign_in`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          user: {
            email,
            password
          }
        })
      })

      const data = await response.json()

      if (!response.ok || !data.is_success) {
        showError(data.messages || 'Ошибка входа')
        return
      }

      setJwt(data.jwt)
    } catch (e) {
      console.error(e)
      showError('Сетевая ошибка')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    setJwt(null)
    setProjects([])
    setEmail('')
    setPassword('')
    setProjectTitle('')
    setProjectDescription('')
    setProjectCategory('')
    setProjectFeedbackRequest('')
    setFeedbackContent('')
    setFeedbackCategory('')
    setFeedbackHelpful(true)
    setSelectedProjectId(null)
    setSelectedProjectFeedbacks([])
  }

  const handleLoadProjects = async () => {
    if (!jwt) {
      showError('Сначала войдите в систему')
      return
    }

    try {
      setLoading(true)
      const response = await fetch(`${API_URL}/api/v1/projects`, {
        headers: {
          Authorization: `Bearer ${jwt}`
        }
      })

      const data = await response.json()

      if (!response.ok) {
        showError(data.messages || 'Ошибка при загрузке проектов')
        return
      }

      setProjects(data)
    } catch (e) {
      console.error(e)
      showError('Сетевая ошибка')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateProject = async () => {
    if (!jwt) {
      showError('Сначала войдите в систему')
      return
    }

    if (!projectTitle || !projectDescription) {
      showError('Заполните название и описание проекта')
      return
    }

    try {
      setLoading(true)
      const response = await fetch(`${API_URL}/api/v1/projects`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${jwt}`
        },
        body: JSON.stringify({
          project: {
            title: projectTitle,
            description: projectDescription,
            category: projectCategory,
            feedback_request: projectFeedbackRequest
          }
        })
      })

      const data = await response.json()

      if (!response.ok || !data.is_success) {
        showError(data.messages || 'Ошибка при создании проекта')
        return
      }

      setProjectTitle('')
      setProjectDescription('')
      setProjectCategory('')
      setProjectFeedbackRequest('')
      await handleLoadProjects()
    } catch (e) {
      console.error(e)
      showError('Сетевая ошибка')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateFeedback = async (projectId) => {
    if (!jwt) {
      showError('Сначала войдите в систему')
      return
    }

    if (!feedbackContent) {
      showError('Напишите текст фидбека')
      return
    }

    try {
      setLoading(true)
      const response = await fetch(
        `${API_URL}/api/v1/projects/${projectId}/feedbacks`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${jwt}`
          },
          body: JSON.stringify({
            feedback: {
              content: feedbackContent,
              category: feedbackCategory,
              is_helpful: feedbackHelpful
            }
          })
        }
      )

      const data = await response.json()

      if (!response.ok || !data.is_success) {
        showError(data.messages || 'Ошибка при создании фидбека')
        return
      }

      await handleLoadFeedbacks(projectId)
      setFeedbackContent('')
      setFeedbackCategory('')
      setFeedbackHelpful(true)
    } catch (e) {
      console.error(e)
      showError('Сетевая ошибка')
    } finally {
      setLoading(false)
    }
  }

  const handleLoadFeedbacks = async (projectId) => {
    if (!jwt) {
      showError('Сначала войдите в систему')
      return
    }

    try {
      setLoading(true)
      const response = await fetch(`${API_URL}/api/v1/projects/${projectId}`, {
        headers: {
          Authorization: `Bearer ${jwt}`
        }
      })

      const data = await response.json()

      if (!response.ok) {
        showError(data.messages || 'Ошибка при загрузке фидбеков')
        return
      }

      setSelectedProjectId(projectId)
      setSelectedProjectFeedbacks(data.feedbacks || [])
    } catch (e) {
      console.error(e)
      showError('Сетевая ошибка')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Panel id={id}>
      <PanelHeader>Feedback Mini App</PanelHeader>

      {fetchedUser && (
        <Group header={<Header size="s">Вы вошли через VK</Header>}>
          <Cell
            before={
              fetchedUser.photo_200 && <Avatar src={fetchedUser.photo_200} />
            }
            subtitle={fetchedUser.city?.title}
          >
            {`${fetchedUser.first_name} ${fetchedUser.last_name}`}
          </Cell>
        </Group>
      )}

      {/* Блок входа показываем только когда нет jwt */}
      {!jwt && (
        <Group header={<Header size="s">Вход в сервис</Header>}>
          <Div>
            <FormLayoutGroup mode="vertical">
              <FormItem top="Email">
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </FormItem>
              <FormItem top="Пароль">
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••"
                />
              </FormItem>
              <FormItem>
                <Button
                  size="l"
                  stretched
                  mode="primary"
                  loading={loading}
                  onClick={handleSignIn}
                >
                  Войти
                </Button>
              </FormItem>
            </FormLayoutGroup>
          </Div>
        </Group>
      )}

      {/* Кнопка выхода показывается только когда jwt есть */}
      {jwt && (
        <Group>
          <Div>
            <Button
              size="m"
              mode="secondary"
              disabled={loading}
              onClick={handleLogout}
            >
              Выйти
            </Button>
          </Div>
        </Group>
      )}

      {/* Создание проекта */}
      <Group header={<Header size="s">Создать проект</Header>}>
        <Div>
          <FormLayoutGroup mode="vertical">
            <FormItem top="Название проекта">
              <Input
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                placeholder="Например, лендинг для студии дизайна"
              />
            </FormItem>
            <FormItem top="Описание">
              <Input
                value={projectDescription}
                onChange={(e) => setProjectDescription(e.target.value)}
                placeholder="Коротко о проекте"
              />
            </FormItem>
            <FormItem top="Категория (необязательно)">
              <Input
                value={projectCategory}
                onChange={(e) => setProjectCategory(e.target.value)}
                placeholder="design / landing / ux и т.п."
              />
            </FormItem>
            <FormItem top="Запрос на фидбек (необязательно)">
              <Input
                value={projectFeedbackRequest}
                onChange={(e) => setProjectFeedbackRequest(e.target.value)}
                placeholder="Например, хочу фидбек по UX"
              />
            </FormItem>
            <FormItem>
              <Button
                size="l"
                stretched
                mode="primary"
                disabled={!jwt || loading}
                onClick={handleCreateProject}
              >
                Создать проект
              </Button>
            </FormItem>
          </FormLayoutGroup>
        </Div>
      </Group>

      {/* Список проектов + фидбек */}
      <Group header={<Header size="s">Проекты</Header>}>
        <Div>
          <Button
            size="l"
            stretched
            mode="secondary"
            disabled={!jwt || loading}
            onClick={handleLoadProjects}
          >
            Загрузить проекты
          </Button>
        </Div>
        {projects.length > 0 && (
          <Div>
            {projects.map((project) => (
              <Group
                key={project.id}
                header={<Header mode="secondary">{project.title}</Header>}
              >
                <Div>{project.description}</Div>

                <Div>
                  <Button
                    size="m"
                    mode="secondary"
                    onClick={() => handleLoadFeedbacks(project.id)}
                  >
                    Показать фидбеки
                  </Button>
                </Div>

                {selectedProjectId === project.id && (
                  <Div>
                    {/* Форма фидбека */}
                    <FormLayoutGroup mode="vertical">
                      <FormItem top="Текст фидбека">
                        <Input
                          value={feedbackContent}
                          onChange={(e) => setFeedbackContent(e.target.value)}
                          placeholder="Напишите, что можно улучшить"
                        />
                      </FormItem>
                      <FormItem top="Категория (необязательно)">
                        <Input
                          value={feedbackCategory}
                          onChange={(e) => setFeedbackCategory(e.target.value)}
                          placeholder="ux / ui / текст и т.п."
                        />
                      </FormItem>
                      <FormItem>
                        <Button
                          size="m"
                          stretched
                          mode="primary"
                          disabled={loading}
                          onClick={() => handleCreateFeedback(project.id)}
                        >
                          Отправить фидбек
                        </Button>
                      </FormItem>
                    </FormLayoutGroup>

                    {/* Список фидбеков */}
                    {selectedProjectFeedbacks.length > 0 && (
                      <Group header={<Header mode="tertiary">Фидбеки</Header>}>
                        {selectedProjectFeedbacks.map((fb) => (
                          <Div key={fb.id}>
                            <b>{fb.user?.email || 'Пользователь'}</b>
                            <div>{fb.content}</div>
                          </Div>
                        ))}
                      </Group>
                    )}
                  </Div>
                )}
              </Group>
            ))}
          </Div>
        )}
      </Group>

      {snackbar}
    </Panel>
  )
}

Home.propTypes = {
  id: PropTypes.string.isRequired,
  fetchedUser: PropTypes.shape({
    photo_200: PropTypes.string,
    first_name: PropTypes.string,
    last_name: PropTypes.string,
    city: PropTypes.shape({
      title: PropTypes.string
    })
  })
}
